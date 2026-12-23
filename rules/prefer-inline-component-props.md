# `nocpiun/prefer-inline-component-props`

Prefer inline prop types for [function components](../README.md#react-component-detection). The rule checks the first parameter of single-parameter components and also allows a second ref parameter on a React `forwardRef` callback. It skips ref types, comparator functions and custom wrappers.

Only unexported, top-level object type aliases and interfaces with simple properties used once are considered. Inherited, generic, recursive, shared, and declarations containing `this` or `typeof` are ignored. A reported candidate that cannot be moved safely because of intervening declarations or comments remains reported, but is not autofixed.

The rule fixes a type declaration only when it immediately precedes the component and can be moved safely into the parameter list.

## ❌ Incorrect

```tsx
import { forwardRef, memo } from "react";

type CardProps = { title: string };

export const Card = memo(forwardRef(({ title }: CardProps, ref) => (
  <h2 ref={ref}>{title}</h2>
)));
```

## ✅ Correct

```tsx
import { forwardRef, memo } from "react";

export const Card = memo(forwardRef(({ title }: { title: string }, ref) => (
  <h2 ref={ref}>{title}</h2>
)));
```
