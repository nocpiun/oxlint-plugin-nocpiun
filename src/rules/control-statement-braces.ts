import { defineRule } from "@oxlint/plugins";
import eslint from "oxlint-plugin-eslint";

const restrictedSyntax = eslint.rules["no-restricted-syntax"];

// Keep the preset's selectors independent of project-defined syntax restrictions.
export default defineRule({
  ...restrictedSyntax,
  meta: {
    ...restrictedSyntax.meta,
    docs: { description: "Require braces around loop bodies and every branch of an if-else chain." },
    defaultOptions: [{
      // Match both a branch with an else and a final else if without one.
      selector: "IfStatement:matches([alternate], .alternate) > .consequent:not(BlockStatement)",
      message: "Use braces around the if or else if body in an if-else chain."
    }, {
      selector: "IfStatement > .alternate:not(BlockStatement, IfStatement)",
      message: "Use braces around the else body."
    }, {
      selector: ":matches(WhileStatement, DoWhileStatement, ForStatement, ForInStatement, ForOfStatement) > .body:not(BlockStatement)",
      message: "Use braces around the loop body."
    }]
  }
});
