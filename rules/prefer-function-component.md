# `nocpiun/prefer-function-component`

Use function declarations for directly exported [function components](../README.md#react-component-detection). This includes anonymous default exports. TypeScript assertions and `satisfies` preserve direct exports. React `memo` and `forwardRef` calls are allowed, as are local function expressions and arrows.

For a named re-export the rule checks the exported alias. It reports `export { badge as Badge }` and skips `export { Badge as badge }`. A default export by identifier uses the local name. Component names must start with an uppercase ASCII letter and contain only ASCII letters and digits.

The rule also forbids React class declarations and expressions, including local classes. The class must directly extend React's `Component` or `PureComponent` and define an instance `render` method or function field. The render function may return a React element, `null` or `undefined`, including only `null` or `undefined`. Static methods, getters and unrelated classes with a method named `render` are ignored.

## ❌ Incorrect

```tsx
import React from "react";

export const Card = () => <div />;

export const Panel = function() {
  return <section />;
};

class Legacy extends React.Component {
  render() {
    return <div />;
  }
}
```

## ✅ Correct

```tsx
import { memo } from "react";

export function Card() {
  return <div />;
}

// Function with camelCase name is not a React component
export const renderBadge = (label: string) => <span>{label}</span>;

const MemoPanel = memo(() => <section />);
export default MemoPanel;
```
