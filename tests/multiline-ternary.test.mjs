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

test.each([true, false])("preserve valid ternaries and nested types (standalone = %s)", (standalone) => {
  const fixture = project({ "valid.ts": sample("valid.ts") }, standalone ? rules : {}, standalone);
  expect(fixture.lint()).toEqual([]);
});

test.each([
  ["JSX conditions after leading comments", "comments.tsx", "comments.fixed.tsx"],
  ["commented arguments and nested branches", "arguments.ts", "arguments.fixed.ts"],
  ["conditional type operators", "types.ts", "types.fixed.ts"]
])("align %s in one pass without Stylistic", (_, input, output) => {
  const fixture = project({ [input]: sample(input) }, rules, true);
  fixture.lint("--fix");
  expect(fixture.read(input)).toBe(sample(output));
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read(input)).toBe(sample(output));
});

test("resolve overlapping conditional type fixes with Stylistic in at most two passes", () => {
  const fixture = project({ "types.ts": sample("types.ts") }, {});
  fixture.lint("--fix");
  fixture.lint("--fix");
  expect(fixture.read("types.ts")).toBe(sample("types.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test.each(["error", "off"])("check indentation after a type branch comment with multiline-ternary set to %s", (severity) => {
  const fixture = project({ "type-comment.ts": sample("type-comment.ts") }, {
    rules: { "nocpiun/multiline-ternary": severity }
  });
  expect(fixture.lint()).toEqual([
    expect.objectContaining({ rule: "@stylistic(indent)", line: 3 })
  ]);
  fixture.lint("--fix");
  expect(fixture.read("type-comment.ts")).toBe(sample("type-comment.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("preserve comments, CRLF and multiline text in nested branches", () => {
  const fixture = project({ "nested.ts": sample("nested.ts", "\r\n") }, rules, true);
  fixture.lint("--fix");
  expect(fixture.read("nested.ts")).toBe(sample("nested.fixed.ts", "\r\n"));
  expect(fixture.lint()).toEqual([]);
});

test("align nested branches and trailing operators after the preset adds parentheses", () => {
  const fixture = project({ "branches.ts": sample("branches.ts") }, {});
  fixture.lint("--fix");
  fixture.lint("--fix");
  expect(fixture.read("branches.ts")).toBe(sample("branches.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("leave ternaries alone when stylistic rules are disabled", () => {
  const fixture = project({ "login.tsx": sample("unindented.tsx") }, { react: true, stylistic: false });
  expect(fixture.lint()).toEqual([]);
});

test("preserve already-aligned sole arguments with leading comments", () => {
  const fixture = project({ "review.ts": sample("review.ts") }, rules, true);
  expect(fixture.lint()).toEqual([]);
  fixture.lint("--fix");
  expect(fixture.read("review.ts")).toBe(sample("review.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});
