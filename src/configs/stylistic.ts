import type { DummyRuleMap } from "oxlint";

export const stylisticRules: DummyRuleMap = {
  "@stylistic/indent": ["error", 2, {
    SwitchCase: 1,
    // Keep conditional type branches checked even when a comment separates them from the operator.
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
  "@stylistic/object-curly-newline": ["error", { multiline: true, consistent: true, minProperties: 5 }],
  "@stylistic/exp-list-style": ["error", {
    overrides: {
      "()": { singleLine: { maxItems: 4 } },
      "[]": "off",
      "<>": "off",
      ImportAttributes: "off",
      JSONObjectExpression: "off"
    }
  }],
  "nocpiun/control-statement-braces": "error",
  "@stylistic/curly-newline": ["error", {
    consistent: true,
    IfStatementConsequent: "always",
    IfStatementAlternative: "always",
    WhileStatement: "always",
    DoWhileStatement: "always",
    ForStatement: "always",
    ForInStatement: "always",
    ForOfStatement: "always"
  }],
  "@stylistic/arrow-parens": ["error", "always"],
  "@stylistic/implicit-arrow-linebreak": ["error", "beside"],
  "@stylistic/nonblock-statement-body-position": ["error", "beside", {
    overrides: { while: "any", do: "any", for: "any" }
  }],
  "@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxEOF: 0 }],
  "@stylistic/no-trailing-spaces": "error",
  "@stylistic/operator-linebreak": ["error", "after", {
    overrides: {
      "&&": "before",
      "||": "before",
      "??": "before",
      "|": "before",
      "&": "before",
      // The ternary rule handles both operators and their indentation in one fix.
      "?": "ignore",
      ":": "ignore",
      "+": "before",
      "-": "before",
      "*": "before",
      "/": "before",
      "%": "before",
      "**": "before",
      "<<": "before",
      ">>": "before",
      ">>>": "before",
      "=": "ignore",
    }
  }],
  "nocpiun/multiline-ternary": "error",
  "nocpiun/multiline-ternary-parens": "error",
  "nocpiun/multiline-union-type": "error",
  "antfu/consistent-chaining": ["error", { allowLeadingPropertyAccess: true }],
  "nocpiun/multiline-condition": "warn"
};

export const typeStyleRules: DummyRuleMap = {
  "@stylistic/member-delimiter-style": ["error", {
    multiline: { delimiter: "none", requireLast: false },
    singleline: { delimiter: "comma", requireLast: false }
  }]
};
