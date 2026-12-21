import type { ESTree, SourceCode, Token } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

interface MemberBounds {
  start: number
  end: number
  multiline: boolean
}

function indentation(lines: string[], line: number) {
  return lines[line - 1].match(/^[ \t]*/)?.[0] ?? "";
}

function hasCommentsInside(sourceCode: SourceCode, node: ESTree.Node) {
  return sourceCode.getCommentsInside(node).length > 0;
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
    multiline: first.loc.start.line !== last.loc.end.line
  };
}

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Wrap multiline type-alias unions in parentheses." },
    fixable: "code",
    schema: [],
    messages: { wrap: "Wrap the multiline union type in parentheses." }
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
      const equals = sourceCode.getTokenBefore(first);
      if(!equals || equals.value !== "=") return;

      const hasSemicolon = last.value === ";";
      const boundaryEnd = hasSemicolon ? last.range[0] : node.range[1];
      const bounds: MemberBounds[] = [];
      for(const member of union.types) {
        const item = memberBounds(sourceCode, member, equals.range[1], boundaryEnd);
        if(!item) return;
        bounds.push(item);
      }

      const comments = hasCommentsInside(sourceCode, node);
      const multilineMember = bounds.some((member) => member.multiline);
      const message = { node: union, messageId: "wrap" as const };
      if(comments || multilineMember) {
        report(message);
        return;
      }

      const prefix = sourceCode.text.slice(node.range[0], equals.range[0]).trimEnd();
      const baseIndent = indentation(sourceCode.lines, node.loc.start.line);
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

      report({
        ...message,
        fix: (fixer) => fixer.replaceTextRange([node.range[0], end], replacement)
      });
    }

    return { TSTypeAliasDeclaration: check };
  }
});
