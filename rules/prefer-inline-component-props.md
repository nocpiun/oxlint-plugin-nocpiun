# `nocpiun/prefer-inline-component-props`

Prefers inline prop types for functions that return JSX and whose names start with an uppercase letter. It also checks functions assigned to variables with uppercase initials.

Only unexported, top-level object type aliases and interfaces with simple properties used once are considered. Inherited, generic, recursive, shared, and declarations containing `this` or `typeof` are ignored. A reported candidate that cannot be moved safely because of intervening declarations or comments remains reported, but is not autofixed.

The rule fixes a type declaration only when it immediately precedes the component and can be moved safely into the parameter list.

## ❌ Incorrect

```tsx
type CardProps = { title: string };

function Card({ title }: CardProps) {
  return <h2>{title}</h2>;
}
```

## ✅ Correct

```tsx
export function Card({ title }: { title: string }) {
  return <h2>{title}</h2>;
}
```
