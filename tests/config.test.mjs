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
  expect(base.jsPlugins.map(({ name }) => name)).not.toContain("better-tailwindcss");

  const next = nocpiun({ nextjs: true, node: true });
  expect(next.plugins).toContain("react");
  expect(next.plugins).toContain("nextjs");
  expect(next.plugins).toContain("jsx-a11y");
  for(const { specifier } of next.jsPlugins) expect(existsSync(specifier), specifier).toBe(true);
  expect(next.rules["unicorn/prefer-node-protocol"]).toBe("error");

  const minimal = nocpiun({ typescript: false, stylistic: false, react: true, a11y: false });
  expect(minimal.plugins).not.toContain("typescript");
  expect(minimal.plugins).not.toContain("nextjs");
  expect(minimal.plugins).not.toContain("jsx-a11y");
  expect(minimal.jsPlugins.map(({ name }) => name)).not.toContain("@stylistic");
  expect(minimal.rules["nocpiun/jsx-self-closing-spacing"]).toBeUndefined();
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
    rules: { "nocpiun/tailwind-class-order": ["warn", {
      order: ["flex", "h-*", "w-*"],
      unknownClassPosition: "start"
    }] }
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

test("allow single quotes and backticks when they avoid escaping double quotes", () => {
  const fixture = project({ "quotes.ts": sample("quotes.ts") }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["@stylistic(quotes)", "@stylistic(quotes)"]);

  fixture.lint("--fix");
  expect(fixture.read("quotes.ts")).toBe(sample("quotes.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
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
        "eslint-js/no-restricted-syntax": ["warn", "VariableDeclarator[id.name=text]"]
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

test("enable component return spacing only with React and stylistic rules", () => {
  const rule = "@stylistic/padding-line-between-statements";
  expect(nocpiun().rules[rule]).toBeUndefined();
  expect(nocpiun({ react: true, stylistic: false }).rules[rule]).toBeUndefined();
  expect(nocpiun({ nextjs: true }).rules[rule][0]).toBe("error");
  expect(nocpiun({ react: true, rules: { [rule]: "off" } }).rules[rule]).toBe("off");
});

test("separate JSX returns and their leading comments from preceding statements", () => {
  const fixture = project({
    "card.tsx": sample("component-return.tsx"),
    "valid.tsx": sample("component-return.valid.tsx")
  }, { react: true });

  const issues = fixture.lint();
  expect(issues).toHaveLength(5);
  for(const issue of issues) {
    expect(issue).toMatchObject({
      file: "card.tsx", rule: "@stylistic(padding-line-between-statements)", severity: "error"
    });
  }

  fixture.lint("--fix");
  expect(fixture.read("card.tsx")).toBe(sample("component-return.fixed.tsx"));
  expect(fixture.read("valid.tsx")).toBe(sample("component-return.valid.tsx"));
  expect(fixture.lint()).toEqual([]);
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
    rule: "typescript(no-explicit-any)", file: "library.ts", line: 1, severity: "error"
  }]);
});
