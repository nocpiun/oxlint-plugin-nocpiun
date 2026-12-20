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

  expect(issues.map((issue) => issue.rule)).toEqual([
    "nocpiun(prefer-function-component)",
    "nocpiun(prefer-function-component)",
    "nocpiun(prefer-function-component)",
    "nocpiun(prefer-function-component)",
    "nocpiun(prefer-function-component)",
    "nocpiun(prefer-function-component)"
  ]);
  expect(issues.map((issue) => issue.line).sort((a, b) => a - b)).toEqual([3, 9, 12, 14, 20, 26]);
});

test("ignore components wrapped by a function and allow declarations", () => {
  const fixture = project({ "valid.tsx": sample("valid.tsx") }, reactOptions);
  expect(fixture.lint()).toEqual([]);
});

test("can be disabled for a project", () => {
  const fixture = project({ "invalid.tsx": sample("invalid.tsx") }, {
    react: true,
    rules: {
      "nocpiun/prefer-function-component": "off",
      "import/no-anonymous-default-export": "off"
    }
  });
  expect(fixture.lint()).toEqual([]);
});
