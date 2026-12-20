import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("multiline-ternary-parens");
const rules = { "nocpiun/multiline-ternary-parens": "error" };
const code = "nocpiun(multiline-ternary-parens)";

test.each([
  ["values", 7],
  ["arguments", 8],
  ["lists", 5]
])("wrap multiline ternaries in %s once and preserve nested branches", (name, count) => {
  const file = `${name}.ts`;
  const fixture = project({ [file]: sample(file) }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(count).fill(code));

  fixture.lint("--fix");
  const expected = sample(`${name}.fixed.ts`);
  expect(fixture.read(file)).toBe(expected);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read(file)).toBe(expected);
});

test.each([true, false])("allow standalone ternary statements with or without parentheses (standalone = %s)", (standalone) => {
  const file = "statements.ts";
  const fixture = project({ [file]: sample(file) }, standalone ? rules : {}, standalone);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read(file)).toBe(sample(file));
});

test("keep inline expressions, conditional types, sole arguments and JSX containers intact", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, { react: true });
  expect(fixture.lint()).toEqual([]);
});

test("fix missing line breaks and parentheses without changing comments, CRLF or literal contents", () => {
  const fixture = project({ "layout.ts": sample("layout.ts", "\r\n") }, rules, true);
  fixture.lint("--fix");
  expect(fixture.read("layout.ts")).toBe(sample("layout.fixed.ts", "\r\n"));
  expect(fixture.lint()).toEqual([]);
});

test("wrap a ternary when only its branch spans lines", () => {
  const fixture = project({ "branch.ts": sample("branch.ts") }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toContain(code);
  fixture.lint("--fix");
  fixture.lint("--fix");
  expect(fixture.read("branch.ts")).toBe(sample("branch.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test.each([
  ["unsafe.js", 4],
  ["following.js", 1]
])("report without joining adjacent statements in %s", (file, count) => {
  const fixture = project({ [file]: sample(file) }, rules, true);
  expect(fixture.lint("--fix").map((issue) => issue.rule)).toEqual(Array(count).fill(code));
  expect(fixture.read(file)).toBe(sample(file));
});

test("let the preset insert a semicolon before wrapping the ternary", () => {
  const fixture = project({ "following.js": sample("following.js") }, {});
  fixture.lint("--fix");
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([code]);
  fixture.lint("--fix");
  expect(fixture.read("following.js")).toBe(sample("following.fixed.js"));
  expect(fixture.lint()).toEqual([]);
});

test.each([true, false])("align leading comments and conditions (standalone = %s)", (standalone) => {
  const fixture = project({ "comments.ts": sample("comments.ts") }, standalone ? rules : {}, standalone);
  const issues = fixture.lint().filter((issue) => issue.rule !== "@stylistic(indent)");
  expect(issues).toEqual([
    expect.objectContaining({ rule: code, line: 2 }),
    expect.objectContaining({ rule: code, line: 9 }),
    expect.objectContaining({ rule: code, line: 16 }),
    expect.objectContaining({ rule: code, line: 23 }),
    expect.objectContaining({ rule: code, line: 29 })
  ]);
  fixture.lint("--fix");
  // Stylistic can align a separate comment with the condition's original indentation.
  if(!standalone) fixture.lint("--fix");
  expect(fixture.read("comments.ts")).toBe(sample("comments.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("allow opting out of parentheses independently of operator alignment", () => {
  const fixture = project({ "branch.ts": sample("branch.ts") }, {
    rules: { "nocpiun/multiline-ternary-parens": "off" }
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["nocpiun(multiline-ternary)"]);
});

test("indent a commented condition when adding parentheses after an assignment", () => {
  const fixture = project({ "review.ts": sample("review.ts") }, rules, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([code]);
  fixture.lint("--fix");
  expect(fixture.read("review.ts")).toBe(sample("review.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});
