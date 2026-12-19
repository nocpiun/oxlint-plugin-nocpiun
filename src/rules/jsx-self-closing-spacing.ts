import { defineRule } from "@oxlint/plugins";

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Leave a space before /> only on tags without props." },
    fixable: "whitespace",
    schema: [],
    messages: {
      space: "Insert one space before /> on a tag without props.",
      adjacent: "Place /> immediately after the last prop."
    }
  },
  create({ sourceCode, report }) {
    return {
      JSXOpeningElement(node) {
        if(!node.selfClosing) return;

        const slash = sourceCode.getLastToken(node, 1);
        if(!slash || slash.value !== "/") return;
        const previous = sourceCode.getTokenBefore(slash, { includeComments: true });
        // A line comment must keep its terminating newline.
        if(!previous || previous.type === "Line") return;

        const space = node.attributes.length === 0 ? " " : "";
        const start = previous.range[1];
        const end = slash.range[0];
        if(sourceCode.text.slice(start, end) === space) return;

        report({
          node: slash,
          messageId: space ? "space" : "adjacent",
          fix: (fixer) => fixer.replaceTextRange([start, end], space)
        });
      }
    };
  }
});
