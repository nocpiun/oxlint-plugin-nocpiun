import { definePlugin } from "@oxlint/plugins";
import blankLineBeforeComponentReturn from "./rules/blank-line-before-component-return.js";
import controlStatementBraces from "./rules/control-statement-braces.js";
import jsxConditionParens from "./rules/jsx-condition-parens.js";
import jsxSelfClosingSpacing from "./rules/jsx-self-closing-spacing.js";
import preferInlineComponentProps from "./rules/prefer-inline-component-props.js";
import multilineCondition from "./rules/multiline-condition.js";
import multilineTernary from "./rules/multiline-ternary.js";
import multilineTernaryParens from "./rules/multiline-ternary-parens.js";
import multilineUnionType from "./rules/multiline-union-type.js";
import preferFunctionComponent from "./rules/prefer-function-component.js";
import tailwindClassOrder from "./rules/tailwind-class-order.js";

export default definePlugin({
  meta: { name: "nocpiun" },
  rules: {
    "blank-line-before-component-return": blankLineBeforeComponentReturn,
    "control-statement-braces": controlStatementBraces,
    "jsx-condition-parens": jsxConditionParens,
    "jsx-self-closing-spacing": jsxSelfClosingSpacing,
    "prefer-inline-component-props": preferInlineComponentProps,
    "multiline-condition": multilineCondition,
    "multiline-ternary": multilineTernary,
    "multiline-ternary-parens": multilineTernaryParens,
    "multiline-union-type": multilineUnionType,
    "prefer-function-component": preferFunctionComponent,
    "tailwind-class-order": tailwindClassOrder
  }
});
