import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

function isExpressionWrapper(node: ESTree.Node) {
  return (
    node.type === "TSAsExpression"
    || node.type === "TSSatisfiesExpression"
    || node.type === "TSNonNullExpression"
    || node.type === "ParenthesizedExpression"
  );
}

function isJsx(node: ESTree.Expression) {
  while(isExpressionWrapper(node)) node = node.expression;
  return node.type === "JSXElement" || node.type === "JSXFragment";
}

function isJsxChild(node: ESTree.Node) {
  // Only the result branches of a ternary can supply the rendered child.
  while(
    node.parent
    && (
      isExpressionWrapper(node.parent)
      || (node.parent.type === "ConditionalExpression" && node.parent.test !== node)
    )
  ) node = node.parent;

  const { parent } = node;
  return parent?.type === "JSXExpressionContainer" && parent.parent.type !== "JSXAttribute";
}

function startsStatement(node: ESTree.Node) {
  while(node.parent?.range[0] === node.range[0]) {
    node = node.parent;
    if(node.type === "ExpressionStatement") return true;
  }
  return false;
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Parenthesize compound conditions before && in JSX." },
    fixable: "code",
    schema: [],
    messages: {
      wrap: "Wrap the compound condition before && in parentheses.",
      mixed: "Use parentheses to group the || condition or the && branch explicitly."
    }
  },
  create({ sourceCode, report }) {
    return {
      LogicalExpression(node) {
        const { left, operator, right, parent } = node;
        if(operator !== "&&") return;

        const fallback = (
          parent.type === "LogicalExpression"
          && parent.operator === "||"
          && parent.right === node
        );
        if(!isJsx(right) && !isJsxChild(fallback ? parent : node)) return;

        // Grouping a || b in a || b && value would change what gets rendered.
        if(fallback && sourceCode.getTokenBefore(node)?.value === "||") {
          report({ node: parent, messageId: "mixed" });
          return;
        }

        // Parentheses around the entire condition put a ")" before the final &&.
        if(
          left.type !== "LogicalExpression"
          || sourceCode.getTokenAfter(left)?.value !== "&&"
        ) return;

        report({
          node: left,
          messageId: "wrap",
          fix(fixer) {
            // A leading "(" can turn a separate statement into a call on the previous line.
            if(startsStatement(node)) {
              const before = sourceCode.getTokenBefore(left);
              if(
                before
                && before.loc.end.line < left.loc.start.line
                && before.value !== ";"
                && before.value !== "{"
              ) return null;
            }

            return [fixer.insertTextBefore(left, "("), fixer.insertTextAfter(left, ")")];
          }
        });
      }
    };
  }
});
