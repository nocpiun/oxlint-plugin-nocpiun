import type { ESTree, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

interface Options {
  maxLength?: number
  indent?: number
  allowGroups?: boolean
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Wrap long logical if conditions with leading operators." },
    fixable: "whitespace",
    schema: [{
      type: "object",
      properties: {
        maxLength: { type: "integer", minimum: 0 },
        indent: { type: "integer", minimum: 0 },
        allowGroups: { type: "boolean" }
      },
      additionalProperties: false
    }],
    messages: { wrap: "Wrap the if condition inside parentheses and start continuation lines with the logical operator." }
  },
  create({ sourceCode, report, options }) {
    const { maxLength = 80, indent = 2, allowGroups = false } = (options[0] ?? {}) as Options;
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";

    return {
      IfStatement(node) {
        const { test } = node;
        if(test.type !== "LogicalExpression" || test.operator === "??") return;

        const open = sourceCode.getFirstToken(node, 1);
        const close = sourceCode.getTokenBefore(node.consequent);
        if(!open || !close) return;

        const multiline = open.loc.start.line !== close.loc.start.line;
        if(!multiline && (!maxLength || close.loc.end.column <= maxLength)) return;

        const operators: Token[] = [];
        const openingOffset = open.range[0];

        // Parenthesized subexpressions form their own group, including mixed && and ||.
        function collect(expression: ESTree.Expression) {
          if(expression.type !== "LogicalExpression") return;
          const previous = sourceCode.getTokenBefore(expression);
          if(
            expression !== test
            && previous?.value === "("
            && previous.range[0] !== openingOffset
          ) return;

          collect(expression.left);
          const operator = sourceCode.getTokensBetween(expression.left, expression.right)
            .find((token) => token.value === expression.operator);
          if(operator) operators.push(operator);
          collect(expression.right);
        }

        collect(test);
        if(!operators.length) return;

        const base = sourceCode.lines[node.loc.start.line - 1].match(/^\s*/)?.[0] ?? "";
        const continuation = newline + base + " ".repeat(indent);
        const edits: { start: number, end: number, text: string }[] = [];

        function separate(left: Token, right: Token, text: string) {
          const sameLine = left.loc.end.line === right.loc.start.line;
          if(text === " ") {
            if(sameLine && right.range[0] > left.range[1]) return;
          } else if(!sameLine) {
            return;
          }

          edits.push({ start: left.range[1], end: right.range[0], text });
        }

        separate(open, sourceCode.getTokenAfter(open)!, continuation);
        for(const operator of operators) {
          const before = sourceCode.getTokenBefore(operator)!;
          const after = sourceCode.getTokenAfter(operator)!;
          if(
            allowGroups
            && multiline
            && before.loc.end.line === operator.loc.start.line
            && operator.loc.end.line === after.loc.start.line
          ) continue;

          separate(before, operator, continuation);
          separate(operator, after, " ");
        }
        separate(sourceCode.getTokenBefore(close)!, close, newline + base);
        if(!edits.length) return;

        report({
          node: test,
          messageId: "wrap",
          fix(fixer) {
            // Never move an operator across a comment or replace comment text.
            if(sourceCode.commentsExistBetween(open, close)) return null;
            return edits.map(({ start, end, text }) => fixer.replaceTextRange([start, end], text));
          }
        });
      }
    };
  }
});
