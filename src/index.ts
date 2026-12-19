import { definePlugin } from "@oxlint/plugins";
import jsxSelfClosingSpacing from "./rules/jsx-self-closing-spacing.js";
import preferInlineComponentProps from "./rules/prefer-inline-component-props.js";
import multilineCondition from "./rules/multiline-condition.js";

export default definePlugin({
  meta: { name: "nocpiun" },
  rules: {
    "jsx-self-closing-spacing": jsxSelfClosingSpacing,
    "prefer-inline-component-props": preferInlineComponentProps,
    "multiline-condition": multilineCondition
  }
});
