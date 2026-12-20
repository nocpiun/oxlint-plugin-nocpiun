import type { ESTree, SourceCode } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

type TypeOperator = ESTree.TSUnionType | ESTree.TSIntersectionType;

function isTypeOperator(node: ESTree.Node): node is TypeOperator {
  return node.type === "TSUnionType" || node.type === "TSIntersectionType";
}

function isInsideTypeArguments(node: ESTree.Node) {
  for(let parent = node.parent; parent; parent = parent.parent) {
    if(parent.type === "TSTypeParameterInstantiation") return true;
    if(parent.type === "Program") return false;
  }
  return false;
}

function indentation(lines: string[], line: number) {
  return lines[line - 1].match(/^[ \t]*/)?.[0] ?? "";
}

function hasCommentsInside(sourceCode: SourceCode, node: ESTree.Node) {
  return sourceCode.getCommentsInside(node).length > 0;
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Wrap multiline union and intersection type expressions in parentheses." },
    fixable: "code",
    schema: [],
    messages: { wrap: "Wrap the multiline type expression in parentheses." }
  },
  create({ sourceCode, report }) {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";

    function check(node: TypeOperator) {
      if(node.loc.start.line === node.loc.end.line) return;
      if(isInsideTypeArguments(node)) return;
      if(node.parent && isTypeOperator(node.parent)) return;

      const first = sourceCode.getFirstToken(node);
      const last = sourceCode.getLastToken(node);
      if(!first || !last) return;

      const before = sourceCode.getTokenBefore(first);
      const after = sourceCode.getTokenAfter(last);
      if(before?.value === "(" && after?.value === ")") return;

      const comments = sourceCode.getCommentsBefore(first).filter((comment) => (
        (!before || comment.range[0] > before.range[1])
        && comment.range[1] <= first.range[0]
      ));
      if(!comments.length && hasCommentsInside(sourceCode, node)) comments.push(...sourceCode.getCommentsInside(node));

      if(comments.length) {
        report({ node, messageId: "wrap" });
        return;
      }

      report({
        node,
        messageId: "wrap",
        *fix(fixer) {
          const previous = before;
          const baseLine = previous?.loc.start.line ?? first.loc.start.line;
          const baseIndent = indentation(sourceCode.lines, baseLine);
          const innerIndent = baseIndent + "  ";
          const startsOnOwnLine = !!previous && previous.loc.end.line < first.loc.start.line;
          const joinsPrevious = startsOnOwnLine && previous && ["=", ":", "?", "=>"].includes(previous.value);

          if(joinsPrevious) {
            yield fixer.replaceTextRange(
              [previous.range[1], first.range[0]],
              ` (${newline}${innerIndent}`
            );
          } else if(!previous || previous.loc.end.line === first.loc.start.line) {
            yield fixer.insertTextBefore(first, `(${newline}${innerIndent}`);
          } else {
            const currentIndent = indentation(sourceCode.lines, first.loc.start.line);
            yield fixer.replaceTextRange(
              [previous.range[1], first.range[0]],
              `(${newline}${currentIndent}`
            );
          }

          const closesOuterType = after
            && [")", "]", ">", "}"].includes(after.value)
            && after.loc.start.line > last.loc.end.line;
          if(closesOuterType) {
            yield fixer.replaceTextRange(
              [last.range[1], after.range[0]],
              newline + baseIndent + ")"
            );
          } else {
            yield fixer.insertTextAfter(last, newline + baseIndent + ")");
          }
        }
      });
    }

    return {
      TSUnionType: check,
      TSIntersectionType: check
    };
  }
});
