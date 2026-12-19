import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

type Component = ESTree.Function | ESTree.ArrowFunctionExpression;
type Declaration = ESTree.TSInterfaceDeclaration | ESTree.TSTypeAliasDeclaration;

function getComponent(parameter: ESTree.Node) {
  if(parameter.type !== "ObjectPattern" && parameter.type !== "Identifier") return;

  const fn = parameter.parent;
  if(
    fn.type !== "FunctionDeclaration"
    && fn.type !== "FunctionExpression"
    && fn.type !== "ArrowFunctionExpression"
  ) return;
  if(fn.typeParameters || fn.params.length !== 1 || fn.params[0] !== parameter) return;

  const name = (
    fn.type === "FunctionDeclaration"
    ? fn.id
    : fn.parent.type === "VariableDeclarator" ? fn.parent.id : null
  );
  if(name?.type !== "Identifier" || !/^[A-Z]/.test(name.name)) return;

  return fn;
}

function getSimpleProps(declaration: Declaration) {
  if(
    declaration.parent.type !== "Program"
    || declaration.declare
    || declaration.typeParameters
  ) return;
  if(
    declaration.type === "TSInterfaceDeclaration"
    && declaration.extends.length
  ) return;

  const body = declaration.type === "TSInterfaceDeclaration" ? declaration.body : declaration.typeAnnotation;
  if(body.type !== "TSInterfaceBody" && body.type !== "TSTypeLiteral") return;
  const members = body.type === "TSInterfaceBody" ? body.body : body.members;
  if(!members.length) return;

  for(const member of members) {
    if(
      member.type !== "TSPropertySignature"
      || member.computed
      || member.key.type !== "Identifier"
      || member.key.name === "ref"
      || !member.typeAnnotation
    ) return;
  }

  return body;
}

export default defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Inline simple private props used by a single JSX component." },
    fixable: "code",
    schema: [],
    messages: { inline: "Inline {{name}} in the component parameter. It is only used here." }
  },
  create({ sourceCode, report }) {
    const declarations: Declaration[] = [];
    const components = new Set<Component>();

    // Only count JSX that the function returns, not JSX in nested callbacks.
    function trackReturn(jsx: ESTree.JSXElement | ESTree.JSXFragment) {
      let parent = jsx.parent;
      while(
        parent.type === "ConditionalExpression"
        || parent.type === "LogicalExpression"
        || parent.type === "TSAsExpression"
        || parent.type === "TSSatisfiesExpression"
      ) parent = parent.parent;

      if(parent.type === "ArrowFunctionExpression") components.add(parent);
      if(parent.type !== "ReturnStatement") return;

      for(let current: ESTree.Node | null = parent.parent; current; current = current.parent) {
        if(
          current.type === "ArrowFunctionExpression"
          || current.type === "FunctionDeclaration"
          || current.type === "FunctionExpression"
        ) {
          components.add(current);
          return;
        }
      }
    }

    function check(declaration: Declaration) {
      const body = getSimpleProps(declaration);
      if(!body) return;

      const [variable] = sourceCode.getDeclaredVariables(declaration);
      if(
        !variable
        || variable.defs.length !== 1
        || variable.references.length !== 1
      ) return;
      const type = variable.references[0].identifier.parent;
      if(
        type.type !== "TSTypeReference"
        || type.typeArguments
        || type.parent.type !== "TSTypeAnnotation"
      ) return;

      const component = getComponent(type.parent.parent);
      if(!component || !components.has(component)) return;
      // A parameter can shadow the symbol in a type query after inlining.
      if(sourceCode.getTokens(body).some((token) => token.value === "this" || token.value === "typeof")) return;

      report({
        node: type,
        messageId: "inline",
        data: { name: declaration.id.name },
        fix(fixer) {
          // Moving a type into a nested scope can change how its names resolve.
          let statement: ESTree.Node = component;
          if(statement.parent?.type === "VariableDeclarator") statement = statement.parent.parent;
          if(
            statement.parent?.type === "ExportNamedDeclaration"
            || statement.parent?.type === "ExportDefaultDeclaration"
          ) {
            statement = statement.parent;
          }
          if(
            statement.parent?.type !== "Program"
            || sourceCode.getTokenAfter(declaration)?.range[0] !== statement.range[0]
            || sourceCode.getCommentsBefore(declaration).length
            || sourceCode.getCommentsInside(declaration).length
            || sourceCode.commentsExistBetween(declaration, statement)
          ) return null;

          return [
            fixer.removeRange([declaration.range[0], statement.range[0]]),
            fixer.replaceText(type, sourceCode.getText(body))
          ];
        }
      });
    }

    return {
      TSInterfaceDeclaration(node) {
        declarations.push(node);
      },
      TSTypeAliasDeclaration(node) {
        declarations.push(node);
      },
      JSXElement: trackReturn,
      JSXFragment: trackReturn,
      "Program:exit"() {
        for(const declaration of declarations) check(declaration);
      }
    };
  }
});
