import type { Comment, ESTree, SourceCode, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import { detectComponents } from "../utils/react.js";

const lineDirective = /^\s*(?:[*/]+\s*)?(?:(?:eslint|oxlint)-disable-next-line|@ts-(?:ignore|expect-error)|prettier-ignore)\b/mu;
const coverageDirective = /^\s*(?:[*/]+\s*)?(?:istanbul|v8|c8|node:coverage)\s+ignore\s+next\b(?:\s+(\d+))?/mu;

function directiveRanges(sourceCode: SourceCode) {
  const ranges: { start: number, end: number }[] = [];
  for(const { value, loc } of sourceCode.getAllComments()) {
    const coverage = coverageDirective.exec(value);
    if(!coverage && !lineDirective.test(value)) continue;

    // Inserting after the last covered line is safe, inserting before it shifts the target.
    const start = loc.end.line;
    ranges.push({ start, end: start + Number(coverage?.[1] ?? 1) });
  }
  return ranges;
}

function hasPreviousStatement(node: ESTree.ReturnStatement) {
  const { parent } = node;
  if(parent.type === "BlockStatement") return parent.body[0] !== node;
  if(parent.type === "SwitchCase") return parent.consequent[0] !== node;
  return false;
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Require a blank line before a return that follows another statement in a function component." },
    fixable: "whitespace",
    schema: [],
    messages: {
      blankLine: "Insert a blank line before the return and its leading comments.",
      manual: "Insert a blank line before the return and its leading comments. Keep any directive immediately above its original target."
    }
  },
  create: detectComponents(({ sourceCode, report }, getComponents) => {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";
    const returns: ESTree.ReturnStatement[] = [];
    let ranges: ReturnType<typeof directiveRanges> | undefined;

    function checkReturn(node: ESTree.ReturnStatement) {
      // Keep trailing comments on the preceding statement and leading comments with the return.
      let anchor: Token | Comment = sourceCode.getTokenBefore(node)!;
      let endLine = anchor.loc.end.line;
      for(const comment of sourceCode.getCommentsBefore(node)) {
        if(comment.loc.start.line > endLine + 1) return;
        if(comment.loc.start.line === anchor.loc.end.line) anchor = comment;
        endLine = comment.loc.end.line;
      }
      if(node.loc.start.line > endLine + 1) return;

      // Never split a shared line or insert a blank line inside a directive's range.
      const line = anchor.loc.end.line;
      ranges ??= directiveRanges(sourceCode);
      if(
        line === node.loc.start.line
        || ranges.some(({ start, end }) => start <= line && line < end)
      ) {
        report({ node, messageId: "manual" });
        return;
      }

      report({
        node,
        messageId: "blankLine",
        fix: (fixer) => fixer.insertTextAfter(anchor, newline)
      });
    }

    return {
      ReturnStatement(node) {
        if(hasPreviousStatement(node)) returns.push(node);
      },
      "Program:exit"() {
        const components = getComponents();
        for(const node of returns) {
          // A callback inside a component owns its own returns.
          const owner = sourceCode.getScope(node).variableScope.block;
          if(components.has(owner)) checkReturn(node);
        }
      }
    };
  })
});
