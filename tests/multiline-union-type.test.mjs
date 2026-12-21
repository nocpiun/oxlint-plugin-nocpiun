import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("multiline-union-type");
const rule = "nocpiun(multiline-union-type)";

test("wrap direct multiline type-alias unions", () => {
  const fixture = project({ "invalid.ts": sample("invalid.ts") }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual([rule, rule, rule]);

  fixture.lint("--fix");
  expect(fixture.read("invalid.ts")).toBe(sample("invalid.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("leave single-line, nested and already parenthesized types alone", () => {
  const fixture = project({ "valid.ts": sample("valid.ts") }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });
  expect(fixture.lint()).toEqual([]);
});

test("preserve parentheses around union members when autofixing", () => {
  const fixture = project({ "parenthesized-members.ts": sample("parenthesized-members.ts") }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(7).fill(rule));

  fixture.lint("--fix");
  expect(fixture.read("parenthesized-members.ts")).toBe(sample("parenthesized-members.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("normalize layout of already parenthesized multiline unions", () => {
  const fixture = project({ "layout.ts": sample("layout.ts") }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(5).fill(rule));

  fixture.lint("--fix");
  expect(fixture.read("layout.ts")).toBe(sample("layout.fixed.ts"));
  expect(fixture.lint()).toEqual([]);
});

test("report but do not fix unions containing comments or multiline members", () => {
  const fixture = project({ "unsafe.ts": sample("unsafe.ts") }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });
  const before = fixture.read("unsafe.ts");
  expect(fixture.lint().map((issue) => issue.rule)).toEqual(Array(6).fill(rule));
  expect(fixture.lint("--fix")).toHaveLength(6);
  expect(fixture.read("unsafe.ts")).toBe(before);
});

test("preserve CRLF line endings, tab indentation, and semicolon-less declarations", () => {
  const noSemi = 'export type NoSemi =\n  "ready"\n  | "pending"\n';
  const noSemiFixed = 'export type NoSemi = (\n  "ready"\n  | "pending"\n)\n';
  const tabbed = 'function pick() {\n\ttype Tabbed =\n\t\t"ready"\n\t\t| "pending";\n\treturn null as unknown as Tabbed;\n}\nexport { pick };\n';
  const tabbedFixed = 'function pick() {\n\ttype Tabbed = (\n\t\t"ready"\n\t\t| "pending"\n\t);\n\treturn null as unknown as Tabbed;\n}\nexport { pick };\n';
  const fixture = project({
    "crlf.ts": sample("invalid.ts", "\r\n"),
    "no-semi.ts": noSemi,
    "tabbed.ts": tabbed
  }, {
    stylistic: false,
    rules: { "nocpiun/multiline-union-type": "error" }
  });

  fixture.lint("--fix");
  expect(fixture.read("crlf.ts")).toBe(sample("invalid.fixed.ts", "\r\n"));
  expect(fixture.read("no-semi.ts")).toBe(noSemiFixed);
  expect(fixture.read("tabbed.ts")).toBe(tabbedFixed);
  expect(fixture.lint()).toEqual([]);
});

test("converge cleanly with the shared stylistic preset", () => {
  const fixture = project({ "preset.ts": sample("preset.ts") }, {});
  expect(fixture.lint().map((issue) => issue.rule)).toContain(rule);

  fixture.lint("--fix");
  const fixed = fixture.read("preset.ts");
  expect(fixed).toBe(sample("preset.fixed.ts"));
  expect(fixture.lint("--fix")).toEqual([]);
  expect(fixture.read("preset.ts")).toBe(fixed);
});
