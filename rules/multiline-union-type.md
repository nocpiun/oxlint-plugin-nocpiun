# `nocpiun/multiline-union-type`

Wraps a multiline union used directly as the right-hand side of a TypeScript type alias. Each member stays on its own line, with `|` at the start of continuation lines.

## ❌ Incorrect

```ts
export type Status =
  | "ready"
  | "pending"
  | "failed";
```

## ✅ Correct

```ts
export type Status = (
  "ready"
  | "pending"
  | "failed"
);
```

Single-line unions, already parenthesized unions, nested generic arguments, intersections, comments, and multiline union members are left unchanged. Expressions containing comments or multiline members are reported without an automatic fix.
