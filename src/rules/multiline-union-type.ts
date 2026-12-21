import type { ESTree, SourceCode, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

interface MemberBounds {
  start: number
  end: number
  startLine: number
  endLine: number
  multiline: boolean
}

function indentation(lines: string[], line: number) {
  return lines[line - 1].match(/^[ \t]*/)?.[0] ?? "";
}

function hasCommentsInside(sourceCode: SourceCode, node: ESTree.Node) {
  return sourceCode.getCommentsInside(node).length > 0;
}

function hasTrailingCommentOnSameLine(sourceCode: SourceCode, node: ESTree.Node) {
  return sourceCode.getCommentsAfter(node).some(
    (comment) => comment.loc.start.line === node.loc.end.line
  );
}

function memberBounds(
  sourceCode: SourceCode,
  member: ESTree.Node,
  boundaryStart: number,
  boundaryEnd: number
): MemberBounds | null {
  const initialFirst = sourceCode.getFirstToken(member);
  const initialLast = sourceCode.getLastToken(member);
  if(!initialFirst || !initialLast) return null;

  let first: Token = initialFirst;
  let last: Token = initialLast;
  while(true) {
    const before = sourceCode.getTokenBefore(first);
    const after = sourceCode.getTokenAfter(last);
    if(
      !before
      || !after
      || before.value !== "("
      || after.value !== ")"
      || before.range[0] < boundaryStart
      || after.range[1] > boundaryEnd
    ) break;
    first = before;
    last = after;
  }

  return {
    start: first.range[0],
    end: last.range[1],
    startLine: first.loc.start.line,
    endLine: last.loc.end.line,
    multiline: first.loc.start.line !== last.loc.end.line
  };
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Wrap multiline type-alias unions in parentheses." },
    fixable: "code",
    schema: [],
    messages: {
      wrap: "Wrap the multiline union type in parentheses.",
      layout: "Place each union member on its own line between the parentheses."
    }
  },
  create({ sourceCode, report }) {
    const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";

    function check(node: ESTree.TSTypeAliasDeclaration) {
      if(node.typeAnnotation.type !== "TSUnionType") return;
      const union = node.typeAnnotation;
      if(union.types.length < 2 || union.loc.start.line === union.loc.end.line) return;

      const first = sourceCode.getFirstToken(union);
      const last = sourceCode.getLastToken(node);
      if(!first || !last) return;

      const hasSemicolon = last.value === ";";
      const beforeUnion = sourceCode.getTokenBefore(first);
      if(!beforeUnion) return;

      let equals: Token | null = null;
      let open: Token | null = null;
      let close: Token | null = null;

      if(beforeUnion.value === "=") {
        equals = beforeUnion;
      } else if(beforeUnion.value === "(") {
        const maybeEquals = sourceCode.getTokenBefore(beforeUnion);
        const endToken = hasSemicolon ? sourceCode.getTokenBefore(last) : last;
        if(maybeEquals?.value === "=" && endToken?.value === ")") {
          equals = maybeEquals;
          open = beforeUnion;
          close = endToken;
        }
      }
      if(!equals) return;

      const boundaryStart = open ? open.range[1] : equals.range[1];
      const boundaryEnd = close ? close.range[0] : (hasSemicolon ? last.range[0] : node.range[1]);
      const bounds: MemberBounds[] = [];
      for(const member of union.types) {
        const item = memberBounds(sourceCode, member, boundaryStart, boundaryEnd);
        if(!item) return;
        bounds.push(item);
      }

      const baseIndent = indentation(sourceCode.lines, node.loc.start.line);
      const trailingComment = !open && !hasSemicolon && hasTrailingCommentOnSameLine(sourceCode, node);
      const comments = hasCommentsInside(sourceCode, node) || trailingComment;
      const multilineMember = bounds.some((member) => member.multiline);
      const message = { node: union, messageId: open ? "layout" as const : "wrap" as const };
      if(comments || multilineMember) {
        if(open && close) {
          const firstInside = sourceCode.getTokenAfter(open, { includeComments: true });
          const lastInside = sourceCode.getTokenBefore(close, { includeComments: true });
          const sharedLine = bounds.some((item, index) => (
            index > 0 && item.startLine === bounds[index - 1].endLine
          ));
          const badLayout = (
            equals.loc.end.line !== open.loc.start.line
            || first.value === "|"
            || sharedLine
            || (firstInside && firstInside.loc.start.line === open.loc.end.line)
            || (lastInside && lastInside.loc.end.line === close.loc.start.line)
            || indentation(sourceCode.lines, close.loc.start.line) !== baseIndent
          );
          if(!badLayout) return;
        }
        report(message);
        return;
      }

      const prefix = sourceCode.text.slice(node.range[0], equals.range[0]).trimEnd();
      const innerIndent = baseIndent + "  ";
      const members = bounds.map((member, index) => {
        const text = sourceCode.text.slice(member.start, member.end).trim();
        return innerIndent + (index ? "| " : "") + text;
      });
      const end = hasSemicolon ? last.range[1] : node.range[1];
      const replacement = [
        `${prefix} = (`,
        ...members,
        `${baseIndent})${hasSemicolon ? ";" : ""}`
      ].join(newline);
      if(open && sourceCode.text.slice(node.range[0], end) === replacement) return;

      report({
        ...message,
        fix: (fixer) => fixer.replaceTextRange([node.range[0], end], replacement)
      });
    }

    return { TSTypeAliasDeclaration: check };
  }
});
