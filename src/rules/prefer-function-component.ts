import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

type ComponentCandidate = {
  node: ESTree.ArrowFunctionExpression | ESTree.Function | ESTree.Class
  kind: "arrow" | "function" | "class"
};

function isTopLevel(node: ESTree.Node) {
  const parent = node.parent;
  return !!parent && (parent.type === "Program" || (
    (parent.type === "ExportNamedDeclaration" || parent.type === "ExportDefaultDeclaration")
    && parent.parent?.type === "Program"
  ));
}

function identifierName(node: ESTree.Node | null | undefined) {
  return node?.type === "Identifier" ? node.name : undefined;
}

function exportName(node: ESTree.ExportSpecifier["exported"]) {
  return node.type === "Identifier" ? node.name : String(node.value);
}

function isComponentName(name: string) {
  return /^[A-Z]/.test(name);
}

function memberName(node: ESTree.Node | null | undefined): string | undefined {
  if(node?.type === "Identifier") return node.name;
  if(node?.type === "MemberExpression" && !node.computed) return memberName(node.property);
  return undefined;
}

function isReactClass(node: ESTree.Class) {
  const superName = memberName(node.superClass);
  if(superName === "Component" || superName === "PureComponent") return true;

  return node.body.body.some((member) => {
    if(member.type === "MethodDefinition") {
      return (
        !member.static
        && member.kind === "method"
        && memberName(member.key) === "render"
        && member.value.type === "FunctionExpression"
        && returnsJsx(member.value)
      );
    }
    if(member.type === "PropertyDefinition") {
      return (
        !member.static
        && memberName(member.key) === "render"
        && !!member.value
        && (
          member.value.type === "ArrowFunctionExpression"
          || member.value.type === "FunctionExpression"
        )
        && returnsJsx(member.value)
      );
    }
    return false;
  });
}

function returnsJsx(node: ESTree.ArrowFunctionExpression | ESTree.Function) {
  if(!node.body) return false;
  if(node.body.type !== "BlockStatement") return returnsJsxExpression(node.body);
  return containsReturnedJsx(node.body);
}

function isNestedScope(node: ESTree.Node) {
  return (
    node.type === "ArrowFunctionExpression"
    || node.type === "FunctionDeclaration"
    || node.type === "FunctionExpression"
    || node.type === "ClassDeclaration"
    || node.type === "ClassExpression"
  );
}

function containsReturnedJsx(node: ESTree.Node): boolean {
  if(node.type === "ReturnStatement") {
    return !!node.argument && returnsJsxExpression(node.argument);
  }
  if(isNestedScope(node)) return false;

  for(const [key, value] of Object.entries(node)) {
    if(key === "parent" || !value || typeof value !== "object") continue;
    if(Array.isArray(value)) {
      if(value.some((child) => child && typeof child === "object" && "type" in child && containsReturnedJsx(child as ESTree.Node))) return true;
    } else if("type" in value && containsReturnedJsx(value as ESTree.Node)) {
      return true;
    }
  }
  return false;
}

function returnsJsxExpression(node: ESTree.Node): boolean {
  switch(node.type) {
    case "JSXElement":
    case "JSXFragment":
      return true;
    case "ConditionalExpression":
      return returnsJsxExpression(node.consequent) || returnsJsxExpression(node.alternate);
    case "LogicalExpression":
      if(node.operator === "&&") return returnsJsxExpression(node.right);
      return returnsJsxExpression(node.left) || returnsJsxExpression(node.right);
    case "SequenceExpression": {
      const last = node.expressions[node.expressions.length - 1];
      return !!last && returnsJsxExpression(last);
    }
    case "ArrayExpression":
      return node.elements.some((element) => (
        !!element
        && element.type !== "SpreadElement"
        && returnsJsxExpression(element)
      ));
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSNonNullExpression":
    case "TSTypeAssertion":
      return returnsJsxExpression(node.expression);
    default:
      return false;
  }
}

function isComponentFunction(
  node: ESTree.ArrowFunctionExpression | ESTree.Function
) {
  return returnsJsx(node);
}

export default defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Prefer function declarations for directly exported React components and disallow React class components." },
    schema: [],
    messages: {
      arrow: "Directly exported React components must use a function declaration instead of an arrow function.",
      function: "Directly exported React components must use a function declaration instead of a function expression.",
      class: "React class components are not allowed."
    }
  },
  create({ report }) {
    const candidates = new Map<string, ComponentCandidate>();
    const exported: { local: string, exported: string }[] = [];
    const defaultReferences: ESTree.Node[] = [];
    const reported = new Set<ESTree.Node>();

    function addCandidate(name: string | undefined, node: ComponentCandidate["node"], kind: ComponentCandidate["kind"]) {
      if(name) candidates.set(name, { node, kind });
    }

    function markExported(local: string | undefined, exportedAs = local) {
      if(local && exportedAs) exported.push({ local, exported: exportedAs });
    }

    function reportCandidate(candidate: ComponentCandidate) {
      if(reported.has(candidate.node)) return;
      reported.add(candidate.node);
      report({ node: candidate.node, messageId: candidate.kind });
    }

    function inspectVariable(declaration: ESTree.VariableDeclaration, directExport: boolean) {
      for(const declarator of declaration.declarations) {
        const name = identifierName(declarator.id);
        if(!name || !declarator.init) continue;

        if(declarator.init.type === "ArrowFunctionExpression") {
          if(isComponentFunction(declarator.init)) addCandidate(name, declarator.init, "arrow");
        } else if(declarator.init.type === "FunctionExpression") {
          if(isComponentFunction(declarator.init)) addCandidate(name, declarator.init, "function");
        } else if(declarator.init.type === "ClassExpression") {
          if(isReactClass(declarator.init)) addCandidate(name, declarator.init, "class");
        }
        if(directExport) markExported(name);
      }
    }

    function inspectExportNamed(node: ESTree.ExportNamedDeclaration) {
      if(node.declaration?.type === "VariableDeclaration") {
        inspectVariable(node.declaration, true);
      } else if(node.declaration?.type === "FunctionDeclaration") {
        const name = identifierName(node.declaration.id);
        markExported(name);
      } else if(node.declaration?.type === "ClassDeclaration") {
        const name = identifierName(node.declaration.id);
        markExported(name);
        if(isReactClass(node.declaration)) addCandidate(name, node.declaration, "class");
      }

      if(!node.source) {
        for(const specifier of node.specifiers) {
          if(specifier.local.type === "Identifier") {
            markExported(specifier.local.name, exportName(specifier.exported));
          }
        }
      }
    }

    function inspectDefault(node: ESTree.ExportDefaultDeclaration) {
      const declaration = node.declaration;
      if(declaration.type === "ArrowFunctionExpression") {
        if(isComponentFunction(declaration)) reportCandidate({ node: declaration, kind: "arrow" });
      } else if(declaration.type === "FunctionExpression") {
        if(isComponentFunction(declaration)) reportCandidate({ node: declaration, kind: "function" });
      } else if(declaration.type === "ClassDeclaration") {
        if(isReactClass(declaration)) reportCandidate({ node: declaration, kind: "class" });
      } else if(declaration.type === "ClassExpression") {
        if(isReactClass(declaration)) reportCandidate({ node: declaration, kind: "class" });
      } else if(declaration.type === "Identifier") {
        defaultReferences.push(declaration);
      }
    }

    return {
      VariableDeclaration(node) {
        if(isTopLevel(node)) inspectVariable(node, false);
      },
      ClassDeclaration(node) {
        if(isTopLevel(node) && node.id && isReactClass(node)) addCandidate(node.id.name, node, "class");
      },
      ExportNamedDeclaration: inspectExportNamed,
      ExportDefaultDeclaration: inspectDefault,
      "Program:exit"() {
        for(const entry of exported) {
          const candidate = candidates.get(entry.local);
          if(!candidate) continue;
          const componentName = entry.exported === "default" ? entry.local : entry.exported;
          if(candidate.kind === "class" || isComponentName(componentName)) reportCandidate(candidate);
        }
        for(const reference of defaultReferences) {
          if(reference.type !== "Identifier") continue;
          const candidate = candidates.get(reference.name);
          if(!candidate) continue;
          if(candidate.kind === "class" || isComponentName(reference.name)) reportCandidate(candidate);
        }
      }
    };
  }
});
