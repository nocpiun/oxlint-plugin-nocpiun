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
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([3, 9, 12, 14, 20, 26, 29, 35, 39, 42, 43]);
});

test("handle default export references, anonymous default classes and deduplication", () => {
  const fixture = project({
    "default-ref.tsx": [
      "const ReferencedDefault = () => <div />;",
      "export default ReferencedDefault;"
    ].join("\n"),
    "default-class.tsx": [
      "class Component {}",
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

test("ignore components wrapped by a function and allow declarations", () => {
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
