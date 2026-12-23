import nocpiun from "oxlint-plugin-nocpiun/config";
import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("jsx-condition-parens");
const rule = "nocpiun/jsx-condition-parens";
const rules = { [rule]: "error" };
const code = "nocpiun(jsx-condition-parens)";

test("allow single checks, explicit groups and unrelated logic", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, rules, true);
  expect(fixture.lint()).toEqual([]);
});

test("wrap compound checks in JSX children, ternary branches and logical operands while preserving comments, grouping and CRLF", () => {
  const fixture = project({ "view.tsx": sample("invalid.tsx", "\r\n") }, rules, true);
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(27).fill(code));

  fixture.lint("--fix");
  const expected = sample("fixed.tsx", "\r\n");
  expect(fixture.read("view.tsx")).toBe(expected);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("view.tsx")).toBe(expected);
});

test("report mixed || and && without choosing which expression to group", () => {
  const source = sample("mixed.tsx");
  const fixture = project({ "mixed.tsx": source }, rules, true);
  expect(fixture.lint("--fix").map((issue) => issue.rule)).toEqual(Array(8).fill(code));
  expect(fixture.read("mixed.tsx")).toBe(source);
});

test("report without joining a preceding semicolonless statement", () => {
  const source = sample("unsafe.tsx");
  const fixture = project({ "unsafe.tsx": source }, rules, true);
  expect(fixture.lint("--fix").map((issue) => issue.rule)).toEqual([code, code]);
  expect(fixture.read("unsafe.tsx")).toBe(source);
});

test("enable the rule with React styling and respect project overrides", () => {
  expect(nocpiun().rules[rule]).toBeUndefined();
  expect(nocpiun({ react: true, stylistic: false }).rules[rule]).toBeUndefined();
  expect(nocpiun({ nextjs: true }).rules[rule]).toBe("error");
  expect(nocpiun({ react: true, rules: { [rule]: "off" } }).rules[rule]).toBe("off");

  const fixture = project({ "badge.tsx": sample("preset.tsx") }, { react: true });
  expect(fixture.lint()).toEqual([{ file: "badge.tsx", line: 2, rule: code, severity: "error" }]);
  fixture.lint("--fix");
  expect(fixture.read("badge.tsx")).toBe(sample("preset.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
