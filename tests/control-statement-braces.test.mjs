import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("control-statement-braces");
const rules = { "nocpiun/control-statement-braces": "error" };

test("allow standalone guards, braced loops and braced chains with or without a final else", () => {
  const source = sample("valid.ts");
  const fixture = project({ "valid.ts": source }, rules, true);
  expect(fixture.lint()).toEqual([]);
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("valid.ts")).toBe(source);
});

test.each([
  ["branches.ts", [2, 3, 7, 9, 10]],
  ["loops.ts", [1, 2, 3, 4, 5, 6, 7, 10]]
])("report each unbraced body in %s without inserting braces", (file, lines) => {
  const source = sample(file);
  const fixture = project({ [file]: source }, rules, true);
  const issues = fixture.lint();
  expect(issues).toEqual(lines.map((line) => ({
    rule: "nocpiun(control-statement-braces)",
    file,
    line,
    severity: "error"
  })));
  expect(fixture.lint("--fix")).toEqual(issues);
  expect(fixture.read(file)).toBe(source);
});
