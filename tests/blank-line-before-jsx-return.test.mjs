import nocpiun from "oxlint-plugin-nocpiun/config";
import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("blank-line-before-jsx-return");
const rule = "nocpiun/blank-line-before-jsx-return";
const code = "nocpiun(blank-line-before-jsx-return)";

test("enable component return spacing only with React and stylistic rules", () => {
  expect(nocpiun().rules[rule]).toBeUndefined();
  expect(nocpiun({ react: true, stylistic: false }).rules[rule]).toBeUndefined();
  expect(nocpiun({ nextjs: true }).rules[rule]).toBe("error");
  expect(nocpiun({ react: true, rules: { [rule]: "off" } }).rules[rule]).toBe("off");
});

test("ignore non-JSX results, array spreads, first statements and correctly spaced returns", () => {
  const source = sample("valid.tsx");
  const fixture = project({ "valid.tsx": source }, { react: true });
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("valid.tsx")).toBe(source);
});

test("separate direct component returns and leading comments while skipping memo and forwardRef", () => {
  const fixture = project({ "card.tsx": sample("invalid.tsx") }, { react: true });
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(5).fill(code));
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([5, 10, 16, 21, 39]);

  fixture.lint("--fix");
  expect(fixture.read("card.tsx")).toBe(sample("fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("check each nested block and switch case independently", () => {
  const fixture = project({ "view.tsx": sample("nested.tsx") }, { [rule]: "error" }, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(6).fill(code));
  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("nested.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("ignore wrapped components, callbacks, helpers and class methods", () => {
  const source = sample("callbacks.tsx");
  const fixture = project({ "view.tsx": source }, { [rule]: "error" }, true);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("view.tsx")).toBe(source);
});

test.each([
  ["inline-directives.jsx", 6],
  ["manual.jsx", 9]
])("report without splitting shared lines or moving directive targets in %s", (file, count) => {
  const source = sample(file);
  const fixture = project({ "card.jsx": source }, {
    [rule]: "error",
    "no-undef": "error",
    "no-warning-comments": "error"
  }, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(count).fill(code));
  expect(fixture.lint("--fix")).toEqual(issues);
  expect(fixture.read("card.jsx")).toBe(source);
  expect(fixture.lint()).toEqual(issues);
});

test("follow TypeScript assertions, skip all calls and preserve CRLF", () => {
  const source = sample("wrappers.tsx", "\r\n");
  const expected = sample("wrappers.fixed.tsx", "\r\n");
  const fixture = project({ "wrapped.tsx": source }, { [rule]: "error" }, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([code, code]);

  fixture.lint("--fix");
  expect(fixture.read("wrapped.tsx")).toBe(expected);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("wrapped.tsx")).toBe(expected);
});
