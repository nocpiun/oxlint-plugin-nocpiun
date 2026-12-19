import type { ESTree, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

type Ternary = ESTree.ConditionalExpression | ESTree.TSConditionalType;

const closingTokens = new Map([["(", ")"], ["[", "]"], ["{", "}"]]);

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Align leading operators and branches in multiline ternaries." },
    fixable: "whitespace",
    schema: [],
    messages: { align: "Start each ternary branch on a new line and align its operator with the other branches." }
  },
  create({ sourceCode, report }) {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";
    const indents = new WeakMap<ESTree.Node, string>();
    const edits = new Map<number, { end: number, text: string }>();
    let root: Ternary | undefined;

    function startsLine(token: Token | ESTree.Comment) {
      const { line, column } = token.loc.start;
      return column === sourceCode.lines[line - 1].search(/\S/);
    }

    function indentation(token: Token | ESTree.Comment) {
      const { line, column } = token.loc.start;
      return edits.get(token.range[0] - column)?.text ?? sourceCode.lines[line - 1].match(/^[ \t]*/)![0];
    }

    function startLine(token: Token | ESTree.Comment, indent: string) {
      const previous = sourceCode.getTokenBefore(token, { includeComments: true })!;
      const { line, column } = token.loc.start;
      if(previous.loc.end.line === line) {
        edits.set(previous.range[1], { end: token.range[0], text: newline + indent });
      } else if(indentation(token) !== indent) {
        edits.set(token.range[0] - column, { end: token.range[0], text: indent });
      }
    }

    function align(operator: Token, last: Token, indent: string, isType: boolean) {
      const first = sourceCode.getTokenAfter(operator)!;
      const { line } = operator.loc.start;

      if(isType && first.loc.start.line === line) return;
      if(
        first.loc.start.line !== line
        && !sourceCode.commentsExistBetween(operator, first)
      ) {
        edits.delete(first.range[0] - first.loc.start.column);
        edits.set(operator.range[1], { end: first.range[0], text: " " });
      }
      startLine(operator, indent);

      if(
        first.loc.end.line === last.loc.start.line
        || closingTokens.get(first.value) !== last.value
        || !startsLine(last)
      ) return;
      const base = indentation(last);
      if(base === indent) return;

      // Only move lines starting with a token, never text inside a multiline literal.
      const tokens = sourceCode.getTokensBetween(first, last, { includeComments: true });
      for(const token of [...tokens, last]) {
        if(!startsLine(token)) continue;
        const prefix = indentation(token);
        if(!prefix.startsWith(base)) continue;
        edits.set(token.range[0] - token.loc.start.column, { end: token.range[0], text: indent + prefix.slice(base.length) });
      }
    }

    function check(node: Ternary) {
      if(node.loc.start.line === node.loc.end.line) return;
      root ??= node;

      const isType = node.type === "TSConditionalType";
      const test = isType ? node.extendsType : node.test;
      const consequent = isType ? node.trueType : node.consequent;
      const alternate = isType ? node.falseType : node.alternate;
      const question = sourceCode.getFirstTokenBetween(test, consequent, (token) => token.value === "?")!;
      const colon = sourceCode.getFirstTokenBetween(consequent, alternate, (token) => token.value === ":")!;
      const first = sourceCode.getFirstToken(node)!;
      const base = indentation(first);
      let indent = !isType && startsLine(first) ? base : base + "  ";
      const outer = indents.get(node.parent);
      if(node.parent.type === "JSXExpressionContainer") {
        const open = sourceCode.getFirstToken(node.parent)!;
        const close = sourceCode.getLastToken(node.parent)!;
        const braceIndent = indentation(open);
        indent = braceIndent + "  ";
        startLine(sourceCode.getTokenAfter(open, { includeComments: true })!, indent);
        startLine(close, braceIndent);
      } else if(outer !== undefined) {
        const before = sourceCode.getTokenBefore(node)?.value;
        if(before === ":") indent = isType ? outer + "  " : outer;
        if(before === "?") indent = outer + "  ";
      }
      indents.set(node, indent);

      // Type operators only move when there is already a break after them.
      align(question, sourceCode.getTokenBefore(colon)!, indent, isType);
      align(colon, sourceCode.getLastToken(node)!, indent, isType);
    }

    function finish(node: Ternary) {
      if(node !== root) return;
      root = undefined;
      if(!edits.size) return;

      // Nested expressions can adjust the same line as their enclosing branch.
      const changes = [...edits];
      edits.clear();
      report({
        node,
        messageId: "align",
        fix: (fixer) => changes.map(([start, { end, text }]) => fixer.replaceTextRange([start, end], text))
      });
    }

    return {
      ConditionalExpression: check,
      "ConditionalExpression:exit": finish,
      TSConditionalType: check,
      "TSConditionalType:exit": finish
    };
  }
});
