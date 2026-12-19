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
  "react/function-component-definition": ["warn", { namedComponents: "function-declaration" }],
  "react-js/jsx-uses-vars": "error",
  "react-js/no-deprecated": "error",
  "react-js/prop-types": "error",
  "react-js/require-render-return": "error",
  "react-js/destructuring-assignment": ["warn", "always", { destructureInSignature: "always" }],
  "react-js/jsx-handler-names": ["warn", {
    checkLocalVariables: true,
    eventHandlerPrefix: "(?:handle|on)"
  }],
  "react-effects/no-derived-state": "warn",
  "react-effects/no-chain-state-updates": "warn",
  "react-effects/no-event-handler": "warn",
  "react-effects/no-adjust-state-on-prop-change": "warn"
};

export const jsxStyleRules: DummyRuleMap = {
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
