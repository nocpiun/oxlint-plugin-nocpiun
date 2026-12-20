# `nocpiun/multiline-ternary-parens`

Wraps a ternary when any part spans multiple lines. The condition is indented inside the parentheses, and the closing parenthesis starts its own line.

Single-line ternaries, JSX expression containers, and TypeScript conditional types are exempt. Standalone ternary statements can use their existing statement boundary. Arguments in calls with multiple arguments and array elements receive their own pair.

## ❌ Incorrect

```ts
const label = ready
  ? "ready"
  : "idle";
```

## ✅ Correct

```ts
const label = (
  ready
  ? "ready"
  : "idle"
);
```
