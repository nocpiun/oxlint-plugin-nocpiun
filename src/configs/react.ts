import type { DummyRuleMap } from "oxlint";

export const reactRules: DummyRuleMap = {
  "react/display-name": "off",
  "react/jsx-key": "error",
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-duplicate-props": "error",
  "react/jsx-no-target-blank": "error",
  "react/jsx-no-undef": "error",
  "react/no-children-prop": "error",
  "react/no-danger-with-children": "error",
  "react/no-direct-mutation-state": "error",
  "react/no-find-dom-node": "error",
  "react/no-is-mounted": "error",
  "react/no-render-return-value": "error",
  "react/no-string-refs": "error",
  "react/no-unescaped-entities": "error",
  "react/no-unknown-property": "error",
  "react/no-unsafe": "off",
  "react/react-in-jsx-scope": "off",
  "react/rules-of-hooks": "error",
  "react/exhaustive-deps": "warn",
  "react/require-render-return": "error",
  "react/jsx-pascal-case": "error",
  "react/function-component-definition": "off",
  "react-js/jsx-uses-vars": "error",
  "nocpiun/prefer-function-component": "error",
  "react-js/no-deprecated": "error",
  "react-js/prop-types": "error",
  "react-js/require-render-return": "error",
  "react-js/destructuring-assignment": ["warn", "always", { destructureInSignature: "always" }],
  "react-js/jsx-handler-names": "off",
  "react-effects/no-derived-state": "off",
  "react-effects/no-chain-state-updates": "off",
  "react-effects/no-event-handler": "off",
  "react-effects/no-adjust-state-on-prop-change": "off"
};

const functionExpression = ":matches(ArrowFunctionExpression, FunctionExpression)";
const componentFunctions = [
  "FunctionDeclaration[id.name=/^[A-Z]/]",
  "ExportDefaultDeclaration > :matches(FunctionDeclaration, FunctionExpression, ArrowFunctionExpression)[id=null]",
  `VariableDeclarator[id.name=/^[A-Z]/] > ${functionExpression}`,
  `CallExpression[callee.name=/^(memo|forwardRef)$/] > ${functionExpression}`,
  `CallExpression[callee.object.name=React][callee.property.name=/^(memo|forwardRef)$/] > ${functionExpression}`
].join(", ");

// Limit descendant matching to result positions in expressions that can return JSX.
const jsxBranch = ":matches(JSXElement, JSXFragment):matches(.consequent, .alternate, .left, .right, .elements, .expression)";
const jsxReturn = [
  "[argument.type=/^JSX(Element|Fragment)$/]",
  `[argument.type=/^(Conditional|Logical|Array|TSAs|TSSatisfies|TSNonNull)Expression$/]:has(${jsxBranch})`
].join(", ");

export const jsxStyleRules: DummyRuleMap = {
  "@stylistic/padding-line-between-statements": ["error", {
    blankLine: "always",
    prev: "*",
    next: { selector: `:matches(${componentFunctions}) > BlockStatement > ReturnStatement:matches(${jsxReturn})` }
  }],
  "react-js/jsx-closing-bracket-location": ["error", "after-props"],
  "react-js/jsx-closing-tag-location": ["error", "tag-aligned"],
  "nocpiun/jsx-self-closing-spacing": "error"
};

export const accessibilityRules: DummyRuleMap = {
  "jsx-a11y/alt-text": "error",
  "jsx-a11y/aria-props": "error",
  "jsx-a11y/aria-proptypes": "error",
  "jsx-a11y/aria-unsupported-elements": "error",
  "jsx-a11y/role-has-required-aria-props": "warn",
  "jsx-a11y/role-supports-aria-props": "warn",
  "jsx-a11y/anchor-is-valid": "error",
  "jsx-a11y/aria-activedescendant-has-tabindex": "error",
  "jsx-a11y/aria-role": "error",
  "jsx-a11y/autocomplete-valid": "error",
  "jsx-a11y/html-has-lang": "error",
  "jsx-a11y/iframe-has-title": "error",
  "jsx-a11y/img-redundant-alt": "error",
  "jsx-a11y/label-has-associated-control": "error",
  "jsx-a11y/lang": "error",
  "jsx-a11y/no-access-key": "error",
  "jsx-a11y/no-aria-hidden-on-focusable": "error",
  "jsx-a11y/no-distracting-elements": "error",
  "jsx-a11y/no-interactive-element-to-noninteractive-role": "error",
  "jsx-a11y/no-noninteractive-element-to-interactive-role": "error",
  "jsx-a11y/no-redundant-roles": "error",
  "jsx-a11y/scope": "error",
  "jsx-a11y/tabindex-no-positive": "error"
};
