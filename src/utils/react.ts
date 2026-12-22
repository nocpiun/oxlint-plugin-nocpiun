import type { ESTree } from "@oxlint/plugins";

export function isComponentName(name: string) {
  return /^[A-Z]/.test(name);
}

export function isExpressionWrapper(node: ESTree.Node) {
  return (
    node.type === "TSAsExpression"
    || node.type === "TSSatisfiesExpression"
    || node.type === "TSNonNullExpression"
    || node.type === "TSTypeAssertion"
    || node.type === "ParenthesizedExpression"
  );
}

// Follow only branches that can contribute JSX to the result, never call arguments or tests.
export function returnsJsxExpression(node: ESTree.Node): boolean {
  if(isExpressionWrapper(node)) return returnsJsxExpression(node.expression);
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
    default:
      return false;
  }
}
