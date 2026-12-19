import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("multiline-condition");
const rules = { "nocpiun/multiline-condition": ["warn", { maxLength: 35 }] };

test("leave short conditions, explicit groups and unrelated statements alone", () => {
  const fixture = project({ "valid.ts": sample("valid.ts") }, rules, true);
  expect(fixture.lint()).toEqual([]);
});

test("wrap logical tests with leading operators and preserve explicit groups", () => {
  const fixture = project({ "invalid.ts": sample("invalid.ts") }, rules, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["nocpiun(multiline-condition)"]);

  fixture.lint("--fix");
  expect(fixture.read("invalid.ts")).toBe(sample("fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("wrap long conditions while preserving indentation and CRLF", () => {
  const fixture = project({ "long.ts": sample("long.ts", "\r\n") }, rules, true);
  fixture.lint("--fix");
  expect(fixture.read("long.ts")).toBe(sample("long.fixed.ts", "\r\n"));
  expect(fixture.lint()).toEqual([]);
});

test("report conditions with comments without changing them", () => {
  const code = sample("comment.ts");
  const fixture = project({ "comment.ts": code }, rules, true);
  expect(fixture.lint("--fix").map((issue) => issue.rule)).toEqual(["nocpiun(multiline-condition)"]);
  expect(fixture.read("comment.ts")).toBe(code);
});

test("allowGroups keeps intentionally paired conditions", () => {
  const fixture = project({ "grouped.ts": sample("grouped.ts") }, {
    "nocpiun/multiline-condition": ["warn", { allowGroups: true, maxLength: 0 }]
  }, true);
  expect(fixture.lint()).toEqual([]);
});
