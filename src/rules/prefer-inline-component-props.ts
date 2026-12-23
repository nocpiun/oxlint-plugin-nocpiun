import type { ESTree, SourceCode } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { detectComponents, isFunction } from "../utils/react.js";

type Declaration = ESTree.TSInterfaceDeclaration | ESTree.TSTypeAliasDeclaration;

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

function isForwardRef(node: ESTree.Node, sourceCode: SourceCode) {
  if(node.type !== "CallExpression") return false;
  const { callee } = node;
  if(callee.type === "Identifier") {
    const reference = sourceCode.getScope(callee).references.find(({ identifier }) => identifier === callee);
    if(!reference?.resolved) return callee.name === "forwardRef";
    const specifier = reference.resolved.defs[0]?.node;
    if(specifier?.type !== "ImportSpecifier") return false;
    const { imported, parent } = specifier;
    return (
      parent.type === "ImportDeclaration"
      && parent.source.value === "react"
      && parent.importKind !== "type"
      && specifier.importKind !== "type"
      && (imported.type === "Identifier" ? imported.name : imported.value) === "forwardRef"
    );
  }
  return (
    callee.type === "MemberExpression"
    && callee.property.type === "Identifier"
    && callee.property.name === "forwardRef"
  );
}

export default defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Inline simple private props used by a single JSX component." },
    fixable: "code",
    schema: [],
    messages: { inline: "Inline {{name}} in the component parameter. It is only used here." }
  },
  create: detectComponents(({ sourceCode, report }, getComponents) => {
    const declarations: Declaration[] = [];

    function check(declaration: Declaration, components: ReadonlySet<ESTree.Node>) {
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

      const parameter = type.parent.parent;
      if(parameter.type !== "ObjectPattern" && parameter.type !== "Identifier") return;
      const fn = parameter.parent;
      if(!isFunction(fn) || fn.typeParameters || fn.params[0] !== parameter) return;
      if(!components.has(fn)) return;
      if(
        fn.params.length > 2
        || (fn.params.length === 2 && !isForwardRef(fn.parent, sourceCode))
      ) return;
      // A parameter can shadow the symbol in a type query after inlining.
      if(sourceCode.getTokens(body).some((token) => token.value === "this" || token.value === "typeof")) return;

      report({
        node: type,
        messageId: "inline",
        data: { name: declaration.id.name },
        fix(fixer) {
          // Moving a type into a nested scope can change how its names resolve.
          let statement: ESTree.Node = fn;
          while(
            statement.parent?.type === "CallExpression"
            && statement.parent.arguments[0] === statement
            && components.has(statement.parent)
          ) {
            statement = statement.parent;
          }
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
      "Program:exit"() {
        const components = getComponents();
        for(const declaration of declarations) {
          check(declaration, components);
        }
      }
    };
  })
});
