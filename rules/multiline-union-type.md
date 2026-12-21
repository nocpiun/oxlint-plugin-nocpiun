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

Single-line unions, single-member unions with a leading `|`, nested generic arguments, and intersections are exempt. Already parenthesized multiline unions are checked for layout, while type aliases containing comments or multiline members are reported without an automatic fix.
