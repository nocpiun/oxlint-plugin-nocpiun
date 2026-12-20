import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("multiline-type-parens");
const rules = { "nocpiun/multiline-type-parens": "error" };

test("wrap multiline union and intersection expressions", () => {
  const fixture = project({ "invalid.ts": sample("invalid.ts") }, {
    stylistic: false,
    rules
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([
    "nocpiun(multiline-type-parens)",
    "nocpiun(multiline-type-parens)",
    "nocpiun(multiline-type-parens)",
    "nocpiun(multiline-type-parens)",
    "nocpiun(multiline-type-parens)"
  ]);

  fixture.lint("--fix");
  expect(fixture.read("invalid.ts")).toBe(sample("invalid.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("leave single-line and already parenthesized type expressions alone", () => {
  const fixture = project({ "valid.ts": sample("valid.ts") }, {
    stylistic: false,
    rules
  });
  expect(fixture.lint()).toEqual([]);
});

test("report but do not fix expressions containing comments", () => {
  const fixture = project({ "comments.ts": sample("comments.ts") }, {
    stylistic: false,
    rules
  });
  const before = fixture.read("comments.ts");
  expect(fixture.lint()).toEqual([{
    rule: "nocpiun(multiline-type-parens)", file: "comments.ts", line: 3, severity: "error"
  }]);
  expect(fixture.lint("--fix")).toHaveLength(1);
  expect(fixture.read("comments.ts")).toBe(before);
});
