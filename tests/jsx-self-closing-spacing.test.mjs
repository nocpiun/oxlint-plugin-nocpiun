import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("jsx-self-closing-spacing");
const rules = { "nocpiun/jsx-self-closing-spacing": "error" };

test("accept correctly spaced tags with and without props", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, rules, true);
  expect(fixture.lint()).toEqual([]);
});

test("fix attributes, spreads and generic arguments while preserving comments", () => {
  const fixture = project({ "invalid.tsx": sample("invalid.tsx") }, rules, true);
  const issues = fixture.lint();
  expect(issues).toHaveLength(6);
  for(const issue of issues) {
    expect(issue.rule).toBe("nocpiun(jsx-self-closing-spacing)");
  }

  fixture.lint("--fix");
  expect(fixture.read("invalid.tsx")).toBe(sample("fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
