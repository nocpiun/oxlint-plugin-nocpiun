import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { isComponentName, isReactClass, returnsElement, unwrap } from "../utils/react.js";

function exportName(node: ESTree.ExportSpecifier["exported"]) {
  return node.type === "Identifier" ? node.name : String(node.value);
}

export default defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Require function declarations for directly exported components and disallow React classes." },
    schema: [],
    messages: {
      arrow: "Directly exported React components must use a function declaration instead of an arrow function.",
      function: "Directly exported React components must use a function declaration instead of a function expression.",
      class: "React class components are not allowed."
    }
  },
  create({ sourceCode, report }) {
    const definitions = new Map<string, ESTree.Node>();
    const exported = new Set<string>();

    function checkExpression(node: ESTree.Node) {
      if(
        node.type !== "ArrowFunctionExpression"
        && node.type !== "FunctionExpression"
      ) return;
      if(!returnsElement(node, sourceCode)) return;
      report({ node, messageId: node.type === "ArrowFunctionExpression" ? "arrow" : "function" });
    }

    function checkClass(node: ESTree.Class) {
      if(isReactClass(node, sourceCode)) report({ node, messageId: "class" });
    }

    return {
      ClassDeclaration: checkClass,
      ClassExpression: checkClass,
      VariableDeclaration(node) {
        const direct = node.parent.type === "ExportNamedDeclaration";
        const owner = direct ? node.parent.parent : node.parent;
        if(owner?.type !== "Program") return;
        for(const { id, init } of node.declarations) {
          if(id.type !== "Identifier" || !init) continue;
          definitions.set(id.name, unwrap(init));
          if(direct && isComponentName(id.name)) exported.add(id.name);
        }
      },
      ExportNamedDeclaration(node) {
        if(
          node.parent.type !== "Program"
          || node.source
          || node.exportKind === "type"
        ) return;
        for(const specifier of node.specifiers) {
          if(
            specifier.local.type !== "Identifier"
            || specifier.exportKind === "type"
          ) continue;
          const local = specifier.local.name;
          const alias = exportName(specifier.exported);
          if(isComponentName(alias === "default" ? local : alias)) exported.add(local);
        }
      },
      ExportDefaultDeclaration(node) {
        const value = unwrap(node.declaration);
        if(value.type === "Identifier") {
          if(isComponentName(value.name)) exported.add(value.name);
          return;
        }
        if(
          value.type === "FunctionExpression"
          && value.id
          && !isComponentName(value.id.name)
        ) return;
        checkExpression(value);
      },
      "Program:exit"() {
        for(const name of exported) {
          const value = definitions.get(name);
          if(value) checkExpression(value);
        }
      }
    };
  }
});
