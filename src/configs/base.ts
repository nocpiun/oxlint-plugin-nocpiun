import type { DummyRuleMap } from "oxlint";

export const baseRules: DummyRuleMap = {
  "no-array-constructor": "error",
  "no-unused-expressions": "off",
  "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
  "no-void": "error",
  "no-else-return": "warn",
  "arrow-body-style": ["error", "as-needed"],
  "import/first": "error",
  "import/no-duplicates": "error",
  "import/no-named-as-default": "off",
  "import/no-anonymous-default-export": "warn",
  "import-js/order": ["warn", {
    groups: ["type", "builtin", "external"],
    "newlines-between": "ignore"
  }],
  "unicorn/prefer-structured-clone": "warn",
  "legibility/no-trivial-wrapper-functions": "off",
  "legibility/prefer-guard-clauses": "warn",
  "legibility/no-unmatched-comments": "off"
};

export const nodeRules: DummyRuleMap = {
  "import/no-commonjs": "error",
  "unicorn/prefer-node-protocol": "error"
};
