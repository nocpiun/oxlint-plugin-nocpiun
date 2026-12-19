import type { DummyRuleMap } from "oxlint";

export const stylisticRules: DummyRuleMap = {
  "@stylistic/indent": ["error", 2, {
    SwitchCase: 1,
    // JSX closers follow the tag column. Ternaries may align with the condition.
    ignoredNodes: ["JSXClosingElement", "JSXClosingFragment", "ConditionalExpression"]
  }],
  "@stylistic/semi": ["error", "always"],
  "@stylistic/quotes": ["error", "double", {
    avoidEscape: true,
    allowTemplateLiterals: "avoidEscape"
  }],
  "@stylistic/keyword-spacing": ["error", {
    after: true,
    overrides: {
      if: { after: false },
      for: { after: false },
      while: { after: false },
      switch: { after: false },
      with: { after: false }
    }
  }],
  "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: true }],
  "@stylistic/arrow-parens": ["error", "always"],
  "@stylistic/implicit-arrow-linebreak": ["error", "beside"],
  "@stylistic/nonblock-statement-body-position": ["error", "beside"],
  "@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxEOF: 0 }],
  "@stylistic/operator-linebreak": ["error", "after", {
    overrides: {
      "&&": "before",
      "||": "before",
      "??": "before",
      "|": "before",
      "&": "before",
      "?": "before",
      ":": "before",
      "+": "before",
      "-": "before",
      "*": "before",
      "/": "before",
      "%": "before",
      "**": "before",
      "<<": "before",
      ">>": "before",
      ">>>": "before",
      "=": "before",
    }
  }],
  "@stylistic/multiline-ternary": ["error", "always-multiline"],
  "antfu/consistent-chaining": ["error", { allowLeadingPropertyAccess: true }],
  "nocpiun/multiline-condition": "warn"
};

export const typeStyleRules: DummyRuleMap = {
  "@stylistic/member-delimiter-style": ["error", {
    multiline: { delimiter: "none", requireLast: false },
    singleline: { delimiter: "comma", requireLast: false }
  }]
};
