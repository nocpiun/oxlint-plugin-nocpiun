# `nocpiun/prefer-inline-component-props`

Prefer inline prop types for [function components](../README.md#react-component-detection). The rule checks the first parameter of single-parameter components and also allows a second ref parameter on a `forwardRef` callback. For recognized wrappers, only the first argument is treated as the render function. Ref types and comparator callbacks are skipped.

If you import `forwardRef` from React as `withRef`, add `settings: { componentWrapperFunctions: ["withRef"] }` to the preset. The rule then inlines eligible props and keeps the ref parameter and its type intact.

Only unexported, top-level object type aliases and interfaces with simple properties used once are considered. Inherited, generic, recursive, shared, and declarations containing `this` or `typeof` are ignored. A reported candidate that cannot be moved safely because of intervening declarations or comments remains reported, but is not autofixed.

The rule fixes a type declaration only when it immediately precedes the component and can be moved safely into the parameter list.

## ❌ Incorrect

```tsx
import { type ForwardedRef, forwardRef, memo } from "react";

type CardProps = { title: string };

export const Card = memo(forwardRef(({ title }: CardProps, ref: ForwardedRef<HTMLHeadingElement>) => (
  <h2 ref={ref}>{title}</h2>
)));
```

## ✅ Correct

```tsx
import { type ForwardedRef, forwardRef, memo } from "react";

export const Card = memo(forwardRef(({ title }: { title: string }, ref: ForwardedRef<HTMLHeadingElement>) => (
  <h2 ref={ref}>{title}</h2>
)));
```
