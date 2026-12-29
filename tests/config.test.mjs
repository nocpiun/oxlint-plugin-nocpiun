import { existsSync } from "node:fs";
import nocpiun from "oxlint-plugin-nocpiun/config";
import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("config");

test("defaults and framework switches load only the selected plugins", () => {
  const base = nocpiun();
  expect(base.plugins).not.toContain("react");
  expect(base.plugins).not.toContain("nextjs");
  expect(base.plugins).toContain("typescript");
  expect(base.jsPlugins.map(({ name }) => name)).toContain("@stylistic");
  expect(base.jsPlugins.map(({ name }) => name)).not.toContain("eslint-js");
  expect(base.rules["nocpiun/control-statement-braces"]).toBe("error");
  expect(base.jsPlugins.map(({ name }) => name)).not.toContain("better-tailwindcss");

  const next = nocpiun({ nextjs: true, node: true });
  expect(next.plugins).toContain("react");
  expect(next.plugins).toContain("nextjs");
  expect(next.plugins).toContain("jsx-a11y");
  for(const { specifier } of next.jsPlugins) {
    expect(existsSync(specifier), specifier).toBe(true);
  }
  expect(next.rules["unicorn/prefer-node-protocol"]).toBe("error");

  const minimal = nocpiun({ typescript: false, stylistic: false, react: true, a11y: false });
  expect(minimal.plugins).not.toContain("typescript");
  expect(minimal.plugins).not.toContain("nextjs");
  expect(minimal.plugins).not.toContain("jsx-a11y");
  expect(minimal.jsPlugins.map(({ name }) => name)).not.toContain("@stylistic");
  expect(minimal.jsPlugins.map(({ name }) => name)).not.toContain("eslint-js");
  expect(minimal.rules["no-void"]).toBe("error");
  expect(minimal.rules["nocpiun/control-statement-braces"]).toBeUndefined();
  expect(minimal.rules["@stylistic/object-curly-newline"]).toBeUndefined();
  expect(minimal.rules["@stylistic/exp-list-style"]).toBeUndefined();
  expect(minimal.rules["@stylistic/no-trailing-spaces"]).toBeUndefined();
  expect(minimal.rules["nocpiun/jsx-self-closing-spacing"]).toBeUndefined();
  for(const name of ["@stylistic/jsx-wrap-multilines", "@stylistic/jsx-function-call-newline"]) {
    expect(base.rules[name]).toBeUndefined();
    expect(minimal.rules[name]).toBeUndefined();
    expect(next.rules[name][0]).toBe("error");
  }
  expect(minimal.overrides).toEqual([]);
});

test("separates the Tailwind switch from its CSS entrypoint", () => {
  const entrypointOnly = nocpiun({ tailwindEntrypoint: "src/styles.css" });
  expect(entrypointOnly.jsPlugins.map(({ name }) => name)).not.toContain("better-tailwindcss");
  expect(entrypointOnly.rules["nocpiun/tailwind-class-order"]).toBeUndefined();

  const enabled = nocpiun({ tailwind: true });
  expect(enabled.jsPlugins.map(({ name }) => name)).not.toContain("better-tailwindcss");
  expect(enabled.settings.nocpiun).toBeUndefined();
  expect(enabled.rules["nocpiun/tailwind-class-order"][0]).toBe("error");
  expect(enabled.rules["nocpiun/tailwind-class-order"][1]).toMatchObject({
    variantOrder: ["parent", "sibling", "base", "structural", "dark", "state", "attribute", "responsive"],
    arbitraryVariantClassPosition: "end",
    unknownClassPosition: "end"
  });

  const configured = nocpiun({ tailwind: true, tailwindEntrypoint: "src/styles.css" });
  expect(configured.settings.nocpiun).toEqual({ tailwindEntrypoint: "src/styles.css" });
  expect(configured.rules["nocpiun/tailwind-class-order"][0]).toBe("error");

  const customized = nocpiun({
    tailwind: true,
    tailwindEntrypoint: "src/styles.css",
    settings: { nocpiun: { customSetting: true } },
    rules: {
      "nocpiun/tailwind-class-order": ["warn", {
        order: ["flex", "h-*", "w-*"],
        unknownClassPosition: "start"
      }]
    }
  });
  expect(customized.settings.nocpiun).toEqual({
    customSetting: true,
    tailwindEntrypoint: "src/styles.css"
  });
  expect(customized.rules["nocpiun/tailwind-class-order"]).toEqual([
    "warn", { order: ["flex", "h-*", "w-*"], unknownClassPosition: "start" }
  ]);
});

test("shared config enforces import ordering, styling, chaining and node rules", () => {
  const fixture = project({
    "a.ts": sample("imports.ts")
  }, { node: true });
  const codes = fixture.lint().map((issue) => issue.rule);
  expect(codes).toEqual(expect.arrayContaining([
    "import-js(order)", "@stylistic(semi)", "antfu(consistent-chaining)", "unicorn(prefer-node-protocol)"
  ]));
});

test("reject the void operator but allow TypeScript void types", () => {
  const source = sample("no-void.ts");
  const fixture = project({ "example.ts": source }, {});
  const issues = fixture.lint("--fix").sort((a, b) => a.line - b.line);
  expect(issues).toEqual([
    { rule: "eslint(no-void)", file: "example.ts", line: 4, severity: "error" },
    { rule: "eslint(no-void)", file: "example.ts", line: 7, severity: "error" }
  ]);
  expect(fixture.read("example.ts")).toBe(source);
});

test("allow single quotes and backticks when they avoid escaping double quotes", () => {
  const fixture = project({ "quotes.ts": sample("quotes.ts") }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["@stylistic(quotes)", "@stylistic(quotes)"]);

  fixture.lint("--fix");
  expect(fixture.read("quotes.ts")).toBe(sample("quotes.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

const syntaxRules = { "eslint-js/no-restricted-syntax": ["warn", "VariableDeclarator[id.name=text]"] };

test.each([
  ["project rules", { rules: syntaxRules }],
  ["file overrides", { overrides: [{ files: ["nested/*.ts"], rules: syntaxRules }] }]
])("keep brace errors alongside syntax warnings from %s", (_, options) => {
  const file = "nested/view.ts";
  const source = sample("control-statements.project.ts");
  const fixture = project({ [file]: source }, options);
  expect(fixture.lint("--fix")).toEqual([
    { rule: "eslint-js(no-restricted-syntax)", file, line: 1, severity: "warning" },
    ...[2, 3, 5, 7, 9].map((line) => ({
      rule: "nocpiun(control-statement-braces)",
      file,
      line,
      severity: "error"
    }))
  ]);
  expect(fixture.read(file)).toBe(source);
});

test("disable brace checks independently of project syntax restrictions", () => {
  const fixture = project({ "view.ts": sample("control-statements.project.ts") }, {
    rules: { ...syntaxRules, "nocpiun/control-statement-braces": "off" }
  });
  expect(fixture.lint()).toEqual([{
    rule: "eslint-js(no-restricted-syntax)",
    file: "view.ts",
    line: 1,
    severity: "warning"
  }]);
});

test.each([
  ["object-curly-newline", 3],
  ["object-curly-newline-count", 4]
])("wrap multiline and five-entry lists across all brace contexts in %s", (name, passes) => {
  const file = "entries.ts";
  const fixture = project({ [file]: sample(`${name}.ts`) }, {});
  const issues = fixture.lint().filter(({ rule }) => rule === "@stylistic(object-curly-newline)");
  // Each example needs a line break at both braces.
  expect(issues).toHaveLength(16);
  for(const issue of issues) {
    expect(issue.severity).toBe("error");
  }

  // Braces, list entries, trailing spaces and TypeScript delimiters can require separate passes.
  for(let pass = 0; pass < passes; pass++) {
    fixture.lint("--fix");
  }
  expect(fixture.read(file)).toBe(sample(`${name}.fixed.ts`));
  expect(fixture.lint()).toEqual([]);
});

test("split multiline lists and calls with five or more arguments while preserving arrays and generics", () => {
  const file = "grouped.ts";
  // Add trailing spaces in memory so editors cannot strip them from the fixture.
  const source = sample("exp-list-style.ts").trimEnd() + "  \n";
  const fixture = project({ [file]: source }, {});
  const rules = fixture.lint().map(({ rule }) => rule);
  expect(rules).toEqual(expect.arrayContaining(["@stylistic(exp-list-style)", "@stylistic(no-trailing-spaces)"]));

  fixture.lint("--fix");
  fixture.lint("--fix");
  expect(fixture.read(file)).toBe(sample("exp-list-style.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("expand braced branches and loops and keep else on the closing brace line", () => {
  const fixture = project({ "view.ts": sample("control-statements.ts") }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(expect.arrayContaining([
    "@stylistic(curly-newline)", "@stylistic(brace-style)"
  ]));

  fixture.lint("--fix");
  // Indent can only see the new lines on the next pass.
  fixture.lint("--fix");
  expect(fixture.read("view.ts")).toBe(sample("control-statements.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("disable branch and loop formatting with stylistic while keeping project-defined ESLint rules", () => {
  const fixture = project({
    "branches.ts": sample("control-statements.project.ts"),
    "layout.ts": sample("control-statements.ts")
  }, {
    stylistic: false,
    overrides: [{
      files: ["branches.ts"],
      rules: syntaxRules
    }]
  });
  expect(fixture.lint()).toEqual([{
    rule: "eslint-js(no-restricted-syntax)",
    file: "branches.ts",
    line: 1,
    severity: "warning"
  }]);
});

test("put union separators at the start of continuation lines", () => {
  const fixture = project({ "inventory.ts": sample("union.ts") }, {
    rules: { "nocpiun/multiline-union-type": "off" }
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["@stylistic(operator-linebreak)"]);

  fixture.lint("--fix");
  expect(fixture.read("inventory.ts")).toBe(sample("union.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("Next enables React, respects ignores and supports project and file overrides", () => {
  const fixture = project({
    "demo.tsx": sample("next.tsx"),
    "components/ui/button.tsx": sample("button.tsx"),
    "generated/test.ts": sample("ignored.ts"),
    "nested/keep.ts": sample("quotes.ts"),
    "example.ts": sample("no-semi.ts"),
    "dist/script.js": sample("ignored.ts")
  }, {
    nextjs: true,
    ignorePatterns: ["generated/**"],
    rules: {
      "nextjs/no-img-element": "error",
      "nocpiun/prefer-inline-component-props": "off",
      "@stylistic/semi": "off"
    },
    overrides: [{
      files: ["nested/*.ts"],
      rules: {
        "@stylistic/quotes": "off",
        ...syntaxRules
      }
    }]
  });

  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule).sort()).toEqual([
    "eslint-js(no-restricted-syntax)", "next(no-img-element)"
  ]);
});

test("TypeScript and React rules can be disabled independently", () => {
  const code = sample("react.tsx");
  const plain = project({ "demo.tsx": code }, {});
  expect(plain.lint()).toEqual([]);
  const react = project({ "demo.tsx": code }, { react: true, typescript: false });
  expect(react.lint().map((issue) => issue.rule)).toEqual(["nocpiun(jsx-self-closing-spacing)"]);
});

test("JSX layout and logical condition fixes converge with third-party rules", () => {
  const fixture = project({
    "app.tsx": sample("layout.tsx")
  }, { react: true });

  fixture.lint("--fix");
  const fixed = fixture.read("app.tsx");
  expect(fixed).toBe(sample("layout.fixed.tsx"));
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("app.tsx")).toBe(fixed);
});

test("wrap multiline JSX and reuse call parentheses for JSX arguments", () => {
  const fixture = project({ "app.tsx": sample("multiline-jsx.tsx") }, { react: true });
  const issues = fixture.lint().filter(({ rule }) => rule.startsWith("@stylistic(jsx-"));
  expect(issues.map(({ rule, line }) => [rule, line])).toEqual([
    ["@stylistic(jsx-wrap-multilines)", 1],
    ["@stylistic(jsx-function-call-newline)", 7],
    ["@stylistic(jsx-wrap-multilines)", 18]
  ]);

  // Wrapping, indentation and closing tag alignment see each other's edits on successive passes.
  for(let pass = 0; pass < 3; pass++) {
    fixture.lint("--fix");
  }
  const expected = sample("multiline-jsx.fixed.tsx");
  expect(fixture.read("app.tsx")).toBe(expected);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("app.tsx")).toBe(expected);
});

test("file overrides win over the TypeScript preset and project defaults", () => {
  const fixture = project({
    "library.ts": sample("any.ts"),
    "legacy/types.ts": sample("any.ts"),
    "legacy/view.tsx": sample("view.tsx")
  }, {
    react: true,
    rules: { "typescript/no-explicit-any": "error" },
    overrides: [{
      files: ["legacy/**"],
      rules: {
        "typescript/no-explicit-any": "off",
        "nocpiun/jsx-self-closing-spacing": "off"
      }
    }]
  });

  expect(fixture.lint()).toEqual([{
    rule: "typescript(no-explicit-any)",
    file: "library.ts",
    line: 1,
    severity: "error"
  }]);
});
