import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("prefer-function-component");
const reactOptions = {
  react: true,
  rules: { "import/no-anonymous-default-export": "off" }
};

test("reject directly exported arrow, function and class components", () => {
  const fixture = project({ "invalid.tsx": sample("invalid.tsx") }, reactOptions);
  const issues = fixture.lint();

  expect(issues.map((issue) => issue.rule)).toEqual(Array(11).fill("nocpiun(prefer-function-component)"));
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([3, 10, 13, 15, 21, 27, 30, 36, 40, 43, 44]);
});

test("handle default export references, anonymous default classes and deduplication", () => {
  const fixture = project({
    "default-ref.tsx": [
      "const ReferencedDefault = () => <div />;",
      "export default ReferencedDefault;"
    ].join("\n"),
    "default-class.tsx": [
      "import { Component } from \"react\";",
      "export default class extends Component {",
      "  render() {",
      "    return <div />;",
      "  }",
      "}"
    ].join("\n"),
    "dedupe.tsx": [
      "const Duplicate = () => <div />;",
      "export { Duplicate };",
      "export default Duplicate;"
    ].join("\n"),
    "default-allowed.tsx": [
      "export default function() {",
      "  return <div />;",
      "}"
    ].join("\n"),
    "default-helper.tsx": [
      "const renderHelper = () => <span />;",
      "export default renderHelper;"
    ].join("\n")
  }, reactOptions);

  const issues = fixture.lint().sort((a, b) => a.file.localeCompare(b.file));
  expect(issues).toEqual([
    { rule: "nocpiun(prefer-function-component)", file: "dedupe.tsx", line: 1, severity: "error" },
    { rule: "nocpiun(prefer-function-component)", file: "default-class.tsx", line: 2, severity: "error" },
    { rule: "nocpiun(prefer-function-component)", file: "default-ref.tsx", line: 1, severity: "error" }
  ]);
});

test("allow wrapped components, declarations and unrelated classes", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, reactOptions);
  expect(fixture.lint()).toEqual([]);
});

test("is only enabled when React rules are enabled and can be disabled for a project", () => {
  const disabled = project({ "invalid.tsx": sample("invalid.tsx") }, {
    react: true,
    rules: {
      "nocpiun/prefer-function-component": "off",
      "import/no-anonymous-default-export": "off"
    }
  });
  expect(disabled.lint()).toEqual([]);

  const noReact = project({ "invalid.tsx": sample("invalid.tsx") }, {
    react: false,
    rules: { "import/no-anonymous-default-export": "off" }
  });
  expect(noReact.lint()).toEqual([]);
});

test("reject local and exported React classes with a matching instance render", () => {
  const fixture = project({ "classes.tsx": sample("classes.tsx") }, {
    "nocpiun/prefer-function-component": "error"
  }, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(5).fill("nocpiun(prefer-function-component)"));
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([4, 8, 12, 16, 20]);
});

test("unwrap assertions on both the definition and the default export", () => {
  const fixture = project({ "exports.tsx": sample("exports.tsx") }, {
    "nocpiun/prefer-function-component": "error"
  }, true);
  const issues = fixture.lint();
  expect(issues.map((issue) => issue.rule)).toEqual(Array(3).fill("nocpiun(prefer-function-component)"));
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([3, 4, 5]);
});
