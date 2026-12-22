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

test("ignore consumed JSX, nested returns and correctly spaced components", () => {
  const source = sample("valid.tsx");
  const fixture = project({ "valid.tsx": source }, { react: true });
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("valid.tsx")).toBe(source);
});

test("separate JSX returns and leading comments in plain and wrapped components", () => {
  const fixture = project({ "card.tsx": sample("invalid.tsx") }, { react: true });
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(7).fill(code));
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([5, 10, 16, 21, 26, 32, 39]);

  fixture.lint("--fix");
  expect(fixture.read("card.tsx")).toBe(sample("fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("preserve inline directives targeting a return or its leading comment", () => {
  const source = sample("inline-directives.jsx");
  const fixture = project({ "card.jsx": source }, {
    [rule]: "error",
    "no-undef": "error",
    "no-warning-comments": "error"
  }, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(6).fill(code));
  expect(fixture.lint("--fix")).toEqual(issues);
  expect(fixture.read("card.jsx")).toBe(source);
  expect(fixture.lint()).toEqual(issues);
});

test("follow nested TypeScript wrappers, stop at unrelated calls and preserve CRLF", () => {
  const source = sample("wrappers.tsx", "\r\n");
  const expected = sample("wrappers.fixed.tsx", "\r\n");
  const fixture = project({ "wrapped.tsx": source }, { [rule]: "error" }, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([code, code, code]);

  fixture.lint("--fix");
  expect(fixture.read("wrapped.tsx")).toBe(expected);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("wrapped.tsx")).toBe(expected);
});
