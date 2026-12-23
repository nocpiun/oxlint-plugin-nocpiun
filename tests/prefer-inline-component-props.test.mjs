import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("prefer-inline-component-props");
const rules = { "nocpiun/prefer-inline-component-props": "warn" };

test("inline private types in function, arrow and function expression components", () => {
  const fixture = project({ "invalid.tsx": sample("invalid.tsx") }, rules, true);
  const issues = fixture.lint();
  expect(issues).toHaveLength(3);
  for(const issue of issues) expect(issue.rule).toBe("nocpiun(prefer-inline-component-props)");

  fixture.lint("--fix");
  expect(fixture.read("invalid.tsx")).toBe(sample("fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("leave public, complex, reused and non-component types alone", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, rules, true);
  expect(fixture.lint()).toEqual([]);
});

test("avoid unsafe moves across declarations or comments", () => {
  const code = sample("unsafe.tsx");
  const fixture = project({ "unsafe.tsx": code }, rules, true);
  expect(fixture.lint("--fix")).toHaveLength(2);
  expect(fixture.read("unsafe.tsx")).toBe(code);
});

test("inline props once through memo and forwardRef while preserving the ref type", () => {
  const fixture = project({ "view.tsx": sample("wrappers.tsx") }, rules, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(3).fill("nocpiun(prefer-inline-component-props)"));
  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("wrappers.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
