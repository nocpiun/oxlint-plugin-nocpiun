# `nocpiun/prefer-function-component`

Requires directly exported React components to use function declarations.

Reports directly exported arrow functions and function expressions that return JSX, as well as exported React class components (classes extending `Component` or `PureComponent`, or defining a non-static `render` method or field that returns JSX, including class expressions assigned to exported variables).

Named arrow functions and function expressions are checked only when their component name is PascalCase: named re-exports use the exported alias (for example `export { badge as Badge }` is reported, while `export { Badge as badge }` is skipped), and default identifier exports (`export default Card` or `export { Card as default }`) use the local name. Lowercase helpers and custom hooks are skipped, while anonymous default arrow/function expressions returning JSX and exported React class components are reported regardless of name. Components wrapped in a call such as `memo(...)` and unexported components are left alone.

## ❌ Incorrect

```tsx
export const Card = () => <div />;

export const Panel = function() {
  return <section />;
};

export class Legacy extends React.Component {
  render() {
    return <div />;
  }
}
```

## ✅ Correct

```tsx
export function Card() {
  return <div />;
}

// Function with camelCase name is not a React component
export const renderBadge = (label: string) => <span>{label}</span>;

const MemoPanel = memo(() => <section />);
export default MemoPanel;
```
