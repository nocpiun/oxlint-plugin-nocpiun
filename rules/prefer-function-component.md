# `nocpiun/prefer-function-component`

Use function declarations for directly exported [function components](../README.md#react-component-detection), including anonymous default exports. Wrapped exports such as `memo(...)` and `forwardRef(...)` are allowed, as are local function expressions and arrows.

The rule checks the local definition for named and default exports. An export alias does not affect component detection. For example, if `Badge` is an arrow component, `export { Badge as badge }` still exposes it directly.

The rule forbids all class declarations and expressions that `eslint-plugin-react` identifies as React components, including local classes. Detection does not require a `render` method.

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
