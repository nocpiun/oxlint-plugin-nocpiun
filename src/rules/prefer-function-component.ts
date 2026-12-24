import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { detectComponents } from "../utils/react.js";

function unwrap(node: ESTree.Node) {
  while(
    node.type === "TSAsExpression"
    || node.type === "TSSatisfiesExpression"
    || node.type === "TSNonNullExpression"
    || node.type === "TSTypeAssertion"
    || node.type === "ParenthesizedExpression"
  ) {
    node = node.expression;
  }
  return node;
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
  create: detectComponents(({ report }, getComponents) => {
    const definitions = new Map<string, ESTree.Node>();
    const exported = new Set<string>();
    const direct = new Set<ESTree.Node>();

    return {
      VariableDeclaration(node) {
        const named = node.parent.type === "ExportNamedDeclaration";
        const owner = named ? node.parent.parent : node.parent;
        if(owner?.type !== "Program") return;
        for(const { id, init } of node.declarations) {
          if(id.type !== "Identifier" || !init) continue;
          definitions.set(id.name, unwrap(init));
          if(named) exported.add(id.name);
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
          exported.add(specifier.local.name);
        }
      },
      ExportDefaultDeclaration(node) {
        if(node.parent.type !== "Program") return;
        const value = unwrap(node.declaration);
        if(value.type === "Identifier") {
          exported.add(value.name);
        } else {
          direct.add(value);
        }
      },
      "Program:exit"() {
        for(const name of exported) {
          const value = definitions.get(name);
          if(value) direct.add(value);
        }
        for(const node of getComponents()) {
          if(
            node.type === "ClassDeclaration"
            || node.type === "ClassExpression"
          ) {
            report({ node, messageId: "class" });
          } else if(direct.has(node)) {
            if(node.type === "ArrowFunctionExpression") report({ node, messageId: "arrow" });
            if(node.type === "FunctionExpression") report({ node, messageId: "function" });
          }
        }
      }
    };
  })
});
