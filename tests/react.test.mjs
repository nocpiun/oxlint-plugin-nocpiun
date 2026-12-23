import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("react");
const rules = {
  "nocpiun/prefer-function-component": "error",
  "nocpiun/prefer-inline-component-props": "warn",
  "nocpiun/blank-line-before-component-return": "error"
};

test("all three rules recognize the same directly exported components", () => {
  const fixture = project({ "components.tsx": sample("components.tsx") }, rules, true);
  const issues = fixture.lint();
  const lines = (name) => issues
    .filter((issue) => issue.rule === `nocpiun(${name})`)
    .map((issue) => issue.line)
    .sort((a, b) => a - b);
  expect(lines("prefer-function-component")).toEqual([4, 11, 17, 23, 29]);
  expect(lines("prefer-inline-component-props")).toEqual([4, 11, 17, 23, 29]);
  expect(lines("blank-line-before-component-return")).toEqual([7, 13, 19, 25, 31]);
});

test("skip functions without an element result or with any unsupported result", () => {
  const source = sample("ignored.tsx");
  const fixture = project({ "ignored.tsx": source }, rules, true);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("ignored.tsx")).toBe(source);
});

test("resolve React calls by binding and keep callbacks and nested returns separate", () => {
  const fixture = project({ "calls.tsx": sample("calls.tsx") }, rules, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(3).fill("nocpiun(blank-line-before-component-return)"));
  fixture.lint("--fix");
  expect(fixture.read("calls.tsx")).toBe(sample("calls.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
