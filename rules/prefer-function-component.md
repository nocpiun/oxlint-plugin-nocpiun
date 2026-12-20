# `nocpiun/prefer-function-component`

Requires directly exported React components to use function declarations.

Reports exported arrow functions, function expressions, and React class components, including class expressions assigned to exported variables. Components wrapped in a call such as `memo(...)` and unexported components are left alone.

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

const MemoPanel = memo(() => <section />);
export default MemoPanel;
```
