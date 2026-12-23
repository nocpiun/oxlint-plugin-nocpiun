import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("if-else-braces");
const rules = { "nocpiun/if-else-braces": "error" };

test("allow standalone guards and braced chains with or without a final else", () => {
  const source = sample("valid.ts");
  const fixture = project({ "branches.ts": source }, rules, true);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("branches.ts")).toBe(source);
});

test("report each unbraced branch without inserting braces", () => {
  const source = sample("invalid.ts");
  const fixture = project({ "branches.ts": source }, rules, true);
  const issues = fixture.lint();
  expect(issues).toEqual([2, 3, 7, 9, 10].map((line) => ({
    rule: "nocpiun(if-else-braces)", file: "branches.ts", line, severity: "error"
  })));
  expect(fixture.lint("--fix")).toEqual(issues);
  expect(fixture.read("branches.ts")).toBe(source);
});
