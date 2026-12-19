import type { ESTree, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

// These tokens can continue a parenthesized expression across a line break.
const continuationTokens = new Set(["(", "[", "+", "-", "<", "*"]);

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Wrap multiline ternary expressions in parentheses." },
    fixable: "code",
    schema: [],
    messages: {
      wrap: "Wrap the entire multiline ternary in parentheses.",
      layout: "Indent the ternary on its own lines between the parentheses."
    }
  },
  create({ sourceCode, report }) {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";

    function indentation(line: number) {
      return sourceCode.lines[line - 1].match(/^[ \t]*/)![0];
    }

    function checkLayout(node: ESTree.ConditionalExpression, open: Token, close: Token) {
      const first = sourceCode.getTokenAfter(open, { includeComments: true })!;
      const last = sourceCode.getTokenBefore(close, { includeComments: true })!;
      const indent = indentation(open.loc.start.line);
      const inner = indent + "  ";
      const breakAfter = first.loc.start.line === open.loc.end.line;
      const breakBefore = last.loc.end.line === close.loc.start.line;
      // Indent before the first comment sharing the condition's line.
      const head = sourceCode.getCommentsBefore(node)
        .find((comment) => comment.loc.start.line === node.loc.start.line) ?? node;
      const { line, column } = head.loc.start;
      const alignTest = column === indentation(line).length && indentation(line) !== inner;
      const alignClose = !breakBefore && indentation(close.loc.start.line) !== indent;
      if(!breakAfter && !breakBefore && !alignTest && !alignClose) return;

      report({
        node,
        messageId: "layout",
        *fix(fixer) {
          if(breakAfter) yield fixer.replaceTextRange([open.range[1], first.range[0]], newline + inner);
          if(alignTest) yield fixer.replaceTextRange([head.range[0] - column, head.range[0]], inner);
          if(breakBefore) yield fixer.replaceTextRange([last.range[1], close.range[0]], newline + indent);
          if(alignClose) yield fixer.replaceTextRange([close.range[0] - close.loc.start.column, close.range[0]], indent);
        }
      });
    }

    return {
      ConditionalExpression(node) {
        if(node.loc.start.line === node.loc.end.line) return;
        const { parent } = node;
        if(parent.type === "JSXExpressionContainer") return;
        if(parent.type === "ConditionalExpression" && parent.test !== node) return;

        const before = sourceCode.getTokenBefore(node);
        let after = sourceCode.getTokenAfter(node);
        // A sole argument can use the call's parentheses, even with a trailing comma.
        if(
          after?.value === ","
          && (
            ((parent.type === "CallExpression" || parent.type === "NewExpression") && parent.arguments.length === 1)
            || (parent.type === "ImportExpression" && !parent.options)
          )
        ) after = sourceCode.getTokenAfter(after);
        if(before?.value === "(" && after?.value === ")") {
          checkLayout(node, before, after);
          return;
        }

        // Either parenthesis can remove a statement boundary that relies on ASI.
        const statement = parent.type === "SequenceExpression" ? parent.parent : parent;
        const joinsPrevious = statement.type === "ExpressionStatement"
          && statement.range[0] === node.range[0]
          && before
          && before.value !== ";";
        const joinsNext = after && after.loc.start.line > node.loc.end.line && (
          continuationTokens.has(after.value)
          || after.type === "RegularExpression"
          || (after.type === "Template" && after.value.startsWith("`"))
        );
        if(joinsPrevious || joinsNext) {
          report({ node, messageId: "wrap" });
          return;
        }

        report({
          node,
          messageId: "wrap",
          *fix(fixer) {
            const { line, column } = node.loc.start;
            const ownLine = indentation(line).length === column;
            const join = ownLine && before && ["=", "=>", ":"].includes(before.value)
              && !sourceCode.commentsExistBetween(before, node);
            const indent = indentation(join ? before.loc.start.line : line);
            const start = join ? before.range[1] : node.range[0];
            yield fixer.replaceTextRange([start, node.range[0]], (join ? " (" : "(") + newline + indent + "  ");

            // A list element moves as a whole. Otherwise only a subexpression that
            // starts on the original line needs its continuation lines shifted.
            const moved = (
              ownLine
              ? node
              : [node.test, node.consequent, node.alternate].find((part) => (
                part.loc.start.line === line && part.loc.end.line > line
              ))
            );
            if(moved && !join) {
              for(const token of sourceCode.getTokens(moved, { includeComments: true })) {
                if(token.range[0] === node.range[0] || token.type === "JSXText") continue;
                if(token.loc.start.column === indentation(token.loc.start.line).length) {
                  yield fixer.insertTextBefore(token, "  ");
                }
              }
            }
            yield fixer.insertTextAfter(node, newline + indent + ")");
          }
        });
      }
    };
  }
});
