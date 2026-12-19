import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("multiline-ternary");
const rules = { "nocpiun/multiline-ternary": "error" };

test.each(["invalid.tsx", "unindented.tsx"])("align JSX ternaries in %s in one pass", (name) => {
  const fixture = project({ "login.tsx": sample(name) }, { nextjs: true });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([
    "nocpiun(multiline-ternary)",
    "nocpiun(multiline-ternary)"
  ]);

  fixture.lint("--fix");
  expect(fixture.read("login.tsx")).toBe(sample("fixed.tsx"));
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("login.tsx")).toBe(sample("fixed.tsx"));
});

test("separate JSX braces even when the operators already align and leave inline ternaries alone", () => {
  const fixture = project({ "label.tsx": sample("attached.tsx", "\r\n") }, { react: true });
  fixture.lint("--fix");
  expect(fixture.read("label.tsx")).toBe(sample("attached.fixed.tsx", "\r\n"));
  expect(fixture.lint()).toEqual([]);
});

test("keep single-line expressions and chains aligned with a standalone condition", () => {
  const fixture = project({ "valid.ts": sample("valid.ts") }, rules, true);
  expect(fixture.lint()).toEqual([]);
});

test("preserve comments, CRLF and multiline text in nested branches", () => {
  const fixture = project({ "nested.ts": sample("nested.ts", "\r\n") }, rules, true);
  fixture.lint("--fix");
  expect(fixture.read("nested.ts")).toBe(sample("nested.fixed.ts", "\r\n"));
  expect(fixture.lint()).toEqual([]);
});

test("fix nested branches and trailing operators without conflicting with Stylistic", () => {
  const fixture = project({ "branches.ts": sample("branches.ts") }, {});
  fixture.lint("--fix");
  expect(fixture.read("branches.ts")).toBe(sample("branches.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("leave ternaries alone when stylistic rules are disabled", () => {
  const fixture = project({ "login.tsx": sample("unindented.tsx") }, { react: true, stylistic: false });
  expect(fixture.lint()).toEqual([]);
});
