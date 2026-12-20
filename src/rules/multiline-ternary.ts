import type { ESTree, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { ternaryContext } from "../utils/ternary.js";

type Ternary = ESTree.ConditionalExpression | ESTree.TSConditionalType;

const closingTokens = new Map([["(", ")"], ["[", "]"], ["{", "}"]]);

function enclosesBranch(first: Token, last: Token, tokens: (Token | ESTree.Comment)[]) {
  // In (first) + call(...), the opening parenthesis closes before the branch ends.
  let depth = 1;
  for(const token of tokens) {
    if(token.type !== "Punctuator") continue;
    if(token.value === first.value) depth++;
    if(token.value === last.value) depth--;
    if(depth === 0) return false;
  }
  return depth === 1;
}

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

      // Keep inline conditional types intact, but align operators that start a line.
      if(isType && first.loc.start.line === line && !startsLine(operator)) return;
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

      const tokens = sourceCode.getTokensBetween(first, last, { includeComments: true });
      if(!enclosesBranch(first, last, tokens)) return;

      // Only move lines starting with a token, never text inside a multiline literal.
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
      const context = isType ? undefined : ternaryContext(sourceCode, node);
      const first = context?.firstToken ?? sourceCode.getFirstToken(node)!;
      const before = context?.previousToken ?? sourceCode.getTokenBefore(first);
      const ownLine = !isType && context!.startsOnOwnLine;
      // Read the pending edit map so nested branches use the destination line.
      const base = indentation(first);
      let indent = ownLine ? base : base + "  ";
      if(
        !isType
        && ownLine
        && before?.value === "("
        && context?.enclosingParens
        && context.leadingComments.length
      ) {
        // The wrapper rule owns the indentation of a commented condition. Use
        // the established inner indentation when the branch operators already
        // use it, while preserving a deliberately deeper argument indentation.
        const inner = indentation(before) + "  ";
        const operatorIndent = indentation(question);
        indent = operatorIndent === inner ? inner : base || inner;
      }
      // Nested types can share a line with the outer condition, so use their actual line indentation.
      const outer = isType ? undefined : indents.get(node.parent);
      if(node.parent.type === "JSXExpressionContainer") {
        const open = sourceCode.getFirstToken(node.parent)!;
        const close = sourceCode.getLastToken(node.parent)!;
        const braceIndent = indentation(open);
        indent = braceIndent + "  ";
        const condition = context?.firstToken ?? sourceCode.getTokenAfter(open)!;
        const jsxLeading: (Token | ESTree.Comment)[] = [];
        let next = sourceCode.getTokenAfter(open, { includeComments: true });
        while(next && next.range[1] <= condition.range[0]) {
          if(next.type === "Line" || next.type === "Block") jsxLeading.push(next as ESTree.Comment);
          next = sourceCode.getTokenAfter(next, { includeComments: true });
        }
        const firstOnLine = new Map<number, Token | ESTree.Comment>();
        for(const token of [...jsxLeading, condition]) {
          firstOnLine.set(token.loc.start.line, firstOnLine.get(token.loc.start.line) ?? token);
        }
        for(const token of firstOnLine.values()) {
          // Comments are not returned as the previous token in every JSX
          // parser context. Replace the whitespace after the opening brace
          // directly when the comment shares that line with the brace.
          const isComment = token.type === "Line" || token.type === "Block";
          if(isComment && token.loc.start.line === open.loc.end.line) {
            edits.set(open.range[1], { end: token.range[0], text: newline + indent });
            continue;
          }
          startLine(token, indent);
        }
        startLine(close, braceIndent);
      } else if(outer !== undefined) {
        if(before?.value === ":") indent = outer;
        if(before?.value === "?") indent = outer + "  ";
        if(before?.value === "(") indent = outer + "  ";
      }
      indents.set(node, indent);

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
