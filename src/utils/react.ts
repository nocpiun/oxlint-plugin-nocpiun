import type { Context, CreateRule, ESTree, Visitor } from "@oxlint/plugins";
import Components from "eslint-plugin-react/lib/util/Components.js";

interface DetectedComponents {
  list(): Record<string, { node: ESTree.Node }>
}

export function isFunction(node: ESTree.Node): node is ESTree.Function | ESTree.ArrowFunctionExpression {
  return (
    node.type === "FunctionDeclaration"
    || node.type === "FunctionExpression"
    || node.type === "ArrowFunctionExpression"
  );
}

function componentNodes(components: DetectedComponents) {
  const nodes = new Set<ESTree.Node>();
  for(const { node } of Object.values(components.list())) {
    nodes.add(node);
    // Wrappers are registered as calls. Only the first argument owns the render body.
    if(node.type !== "CallExpression") continue;
    const render = node.arguments[0];
    if(render && isFunction(render)) nodes.add(render);
  }
  return nodes;
}

// Read the final list at Program:exit, after eslint-plugin-react has visited the file.
export function detectComponents(
  create: (context: Context, getComponents: () => ReadonlySet<ESTree.Node>) => Visitor
): CreateRule["create"] {
  return Components.detect((context: Context, components: DetectedComponents) => create(
    context,
    () => componentNodes(components)
  )) as CreateRule["create"];
}
