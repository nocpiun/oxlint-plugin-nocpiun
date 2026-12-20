import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { ternaryContext } from "../utils/ternary.js";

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

    function checkLayout(
      node: ESTree.ConditionalExpression,
      context: ReturnType<typeof ternaryContext>
    ) {
      const { open, close } = context.enclosingParens!;
      const first = sourceCode.getTokenAfter(open, { includeComments: true })!;
      const last = sourceCode.getTokenBefore(close, { includeComments: true })!;
      const indent = indentation(open.loc.start.line);
      const inner = indent + "  ";
      const breakAfter = first.loc.start.line === open.loc.end.line;
      const breakBefore = last.loc.end.line === close.loc.start.line;
      // Only change the whitespace before the first comment or token on each line.
      const misaligned = [...context.leadingComments, context.firstToken].filter((part) => {
        const { line, column } = part.loc.start;
        const current = indentation(line);
        return column === current.length && current !== inner;
      });
      const alignClose = !breakBefore && indentation(close.loc.start.line) !== indent;
      if(!breakAfter && !breakBefore && !misaligned.length && !alignClose) return;

      report({
        node: misaligned[0] ?? node,
        messageId: "layout",
        *fix(fixer) {
          if(breakAfter) yield fixer.replaceTextRange([open.range[1], first.range[0]], newline + inner);
          for(const part of misaligned) {
            const start = part.range[0];
            yield fixer.replaceTextRange([start - part.loc.start.column, start], inner);
          }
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

        const context = ternaryContext(sourceCode, node);
        if(context.enclosingParens) {
          checkLayout(node, context);
          return;
        }
        if(parent.type === "ExpressionStatement") return;

        // Either parenthesis can remove a statement boundary that relies on ASI.
        const { before, after } = {
          before: context.previousToken,
          after: context.nextToken
        };
        const joinsPrevious = parent.type === "SequenceExpression"
          && parent.parent.type === "ExpressionStatement"
          && parent.parent.range[0] === node.range[0]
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
            // Leave a trailing comment on the previous argument's line.
            const leading = context.leadingComments;
            const head = leading[0] ?? context.firstToken;
            const { line } = head.loc.start;
            const ownLine = context.startsOnOwnLine;
            const join = ownLine && before && ["=", "=>", ":"].includes(before.value);
            const indent = indentation(join ? before.loc.start.line : line);
            const start = join ? before.range[1] : head.range[0];
            yield fixer.replaceTextRange([start, head.range[0]], (join ? " (" : "(") + newline + indent + "  ");

            const inner = indent + "  ";
            const adjustedLines = new Set<number>();
            for(const part of [...leading, context.firstToken]) {
              const partLine = part.loc.start.line;
              if(adjustedLines.has(partLine)) continue;
              if(partLine === head.loc.start.line) continue;
              const prefix = sourceCode.lines[partLine - 1].match(/^[ 	]*/)?.[0] ?? "";
              if(part.loc.start.column !== prefix.length) continue;
              if(prefix === inner) continue;
              adjustedLines.add(partLine);
              yield fixer.replaceTextRange([
                part.range[0] - part.loc.start.column,
                part.range[0]
              ], inner);
            }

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
              const tokens = sourceCode.getTokens(moved, { includeComments: true });
              for(const token of tokens) {
                if(adjustedLines.has(token.loc.start.line)) continue;
                if(token.range[0] === head.range[0]) continue;
                if(token.type === "JSXText") continue;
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
