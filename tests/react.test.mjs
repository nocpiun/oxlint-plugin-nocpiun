import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("react");
const rules = {
  "nocpiun/prefer-function-component": "error",
  "nocpiun/prefer-inline-component-props": "warn",
  "nocpiun/blank-line-before-component-return": "error"
};

test("all three rules follow eslint-plugin-react for JSX, null and mixed returns", () => {
  const fixture = project({ "components.tsx": sample("components.tsx") }, rules, true);
  const issues = fixture.lint();
  const lines = (name) => issues
    .filter((issue) => issue.rule === `nocpiun(${name})`)
    .map((issue) => issue.line)
    .sort((a, b) => a - b);
  const declarations = [4, 11, 17, 23, 29, 35, 41, 47];
  expect(lines("prefer-function-component")).toEqual(declarations);
  expect(lines("prefer-inline-component-props")).toEqual(declarations);
  expect(lines("blank-line-before-component-return")).toEqual([7, 13, 19, 25, 31, 37, 43, 49]);
});

test("leave functions outside the plugin's component list untouched", () => {
  const source = sample("ignored.tsx");
  const fixture = project({ "ignored.tsx": source }, rules, true);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("ignored.tsx")).toBe(source);
});

test("deduplicate wrappers and keep comparator and helper returns separate", () => {
  const fixture = project({ "calls.tsx": sample("calls.tsx") }, rules, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(3).fill("nocpiun(blank-line-before-component-return)"));
  fixture.lint("--fix");
  expect(fixture.read("calls.tsx")).toBe(sample("calls.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("honor componentWrapperFunctions in the React preset", () => {
  const files = { "configured.tsx": sample("configured.tsx") };
  const defaults = project(files, { react: true });
  expect(defaults.lint()).toEqual([]);

  const fixture = project(files, { react: true, settings: { componentWrapperFunctions: ["cache"] } });
  expect(fixture.lint().map((issue) => issue.rule).sort()).toEqual([
    "nocpiun(blank-line-before-component-return)",
    "nocpiun(prefer-inline-component-props)"
  ]);
  fixture.lint("--fix");
  expect(fixture.read("configured.tsx")).toBe(sample("configured.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
