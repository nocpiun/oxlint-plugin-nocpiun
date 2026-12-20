import type { ESTree, SourceCode } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";

function indentation(lines: string[], line: number) {
  return lines[line - 1].match(/^[ \t]*/)?.[0] ?? "";
}

function hasCommentsInside(sourceCode: SourceCode, node: ESTree.Node) {
  return sourceCode.getCommentsInside(node).length > 0;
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
      if(union.loc.start.line === union.loc.end.line) return;

      const first = sourceCode.getFirstToken(union);
      const last = sourceCode.getLastToken(node);
      if(!first || !last) return;
      const equals = sourceCode.getTokenBefore(first);
      if(!equals || equals.value !== "=") return;

      const comments = hasCommentsInside(sourceCode, node);
      const multilineMember = union.types.some((member) => member.loc.start.line !== member.loc.end.line);
      const message = { node: union, messageId: "wrap" as const };
      if(comments || multilineMember) {
        report(message);
        return;
      }

      const prefix = sourceCode.text.slice(node.range[0], equals.range[0]).trimEnd();
      const baseIndent = indentation(sourceCode.lines, node.loc.start.line);
      const innerIndent = baseIndent + "  ";
      const members = union.types.map((member, index) => {
        const text = sourceCode.getText(member).trim();
        return innerIndent + (index ? "| " : "") + text;
      });
      const hasSemicolon = last.value === ";";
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
