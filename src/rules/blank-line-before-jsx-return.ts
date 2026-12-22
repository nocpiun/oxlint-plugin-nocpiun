import type { Comment, ESTree, SourceCode, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { isComponentName, isExpressionWrapper, returnsJsxExpression } from "../utils/react.js";

const nextLineDirective = /^\s*(?:eslint|oxlint)-disable-next-line(?:\s|$)/u;

function hasNextLineDirective(sourceCode: SourceCode, anchor: Token | Comment) {
  // Block directives can appear inside the statement, before its final token.
  let token: Token | Comment | null = anchor;
  while(token?.loc.end.line === anchor.loc.end.line) {
    if(
      (token.type === "Line" || token.type === "Block")
      && nextLineDirective.test(token.value)
    ) return true;
    token = sourceCode.getTokenBefore(token, { includeComments: true });
  }
  return false;
}

function isReactWrapper(callee: ESTree.Expression) {
  if(
    callee.type === "MemberExpression"
    && !callee.computed
    && callee.object.type === "Identifier"
    && callee.object.name === "React"
    && callee.property.type === "Identifier"
  ) callee = callee.property;

  return callee.type === "Identifier" && (callee.name === "memo" || callee.name === "forwardRef");
}

function isComponentFunction(node: ESTree.Node) {
  if(node.type === "FunctionDeclaration") {
    return node.id ? isComponentName(node.id.name) : node.parent.type === "ExportDefaultDeclaration";
  }
  if(
    node.type !== "FunctionExpression"
    && node.type !== "ArrowFunctionExpression"
  ) return false;

  let expression: ESTree.Node = node;
  while(expression.parent && isExpressionWrapper(expression.parent)) {
    expression = expression.parent;
  }
  const { parent } = expression;
  if(parent.type === "VariableDeclarator") {
    return parent.init === expression && parent.id.type === "Identifier" && isComponentName(parent.id.name);
  }
  if(parent.type === "ExportDefaultDeclaration") return !node.id;
  return (
    parent.type === "CallExpression"
    && parent.arguments[0] === expression
    && isReactWrapper(parent.callee)
  );
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Require a blank line before a component's top-level JSX return." },
    fixable: "whitespace",
    schema: [],
    messages: {
      blankLine: "Insert a blank line before the JSX return and its leading comments.",
      directive: "Move the disable-next-line directive to its own line immediately above the line it currently targets. Leave a blank line before the directive."
    }
  },
  create({ sourceCode, report }) {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";

    return {
      ReturnStatement(node) {
        const block = node.parent;
        if(
          block.type !== "BlockStatement"
          || block.body[0] === node
          || !node.argument
          || !isComponentFunction(block.parent)
          || !returnsJsxExpression(node.argument)
        ) return;

        // Keep trailing comments on the preceding statement and leading comments with the return.
        let anchor: Token | Comment = sourceCode.getTokenBefore(node)!;
        let endLine = anchor.loc.end.line;
        for(const comment of sourceCode.getCommentsBefore(node)) {
          if(comment.loc.start.line > endLine + 1) return;
          if(comment.loc.start.line === anchor.loc.end.line) anchor = comment;
          endLine = comment.loc.end.line;
        }
        if(node.loc.start.line > endLine + 1) return;

        // Inserting a blank line after the directive would change which line it covers.
        if(hasNextLineDirective(sourceCode, anchor)) {
          report({ node, messageId: "directive" });
          return;
        }

        report({
          node,
          messageId: "blankLine",
          fix(fixer) {
            if(anchor.loc.end.line < node.loc.start.line) return fixer.insertTextAfter(anchor, newline);
            const indent = sourceCode.lines[node.loc.start.line - 1].match(/^\s*/)?.[0] ?? "";
            return fixer.replaceTextRange([anchor.range[1], node.range[0]], newline + newline + indent);
          }
        });
      }
    };
  }
});
