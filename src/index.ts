import { definePlugin } from "@oxlint/plugins";
import jsxSelfClosingSpacing from "./rules/jsx-self-closing-spacing.js";
import preferInlineComponentProps from "./rules/prefer-inline-component-props.js";
import multilineCondition from "./rules/multiline-condition.js";
import multilineTernary from "./rules/multiline-ternary.js";
import multilineTernaryParens from "./rules/multiline-ternary-parens.js";
import tailwindClassOrder from "./rules/tailwind-class-order.js";

export default definePlugin({
  meta: { name: "nocpiun" },
  rules: {
    "jsx-self-closing-spacing": jsxSelfClosingSpacing,
    "prefer-inline-component-props": preferInlineComponentProps,
    "multiline-condition": multilineCondition,
    "multiline-ternary": multilineTernary,
    "multiline-ternary-parens": multilineTernaryParens,
    "tailwind-class-order": tailwindClassOrder
  }
});
