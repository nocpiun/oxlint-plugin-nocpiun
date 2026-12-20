# `nocpiun/tailwind-class-order`

Checks Tailwind class order. Enable it with `tailwind: true`. Pass `tailwindEntrypoint` when the rule needs to distinguish unknown classes from Tailwind classes.

```ts
export default nocpiun({
  tailwind: true,
  tailwindEntrypoint: "src/styles.css",
  rules: {
    "nocpiun/tailwind-class-order": ["error", {
      order: ["container", "flex", "grid", "h-*", "w-*", "bg-*", "p-*", "text-*"],
      variantOrder: [
        "parent", "sibling", "base", "structural",
        "dark", "state", "attribute", "responsive"
      ],
      arbitraryVariantClassPosition: "end",
      unknownClassPosition: "end"
    }]
  }
});
```

The `order` array is read from left to right. Exact entries match one class, and entries ending in `*` match a class family. Variant classes are ordered by their base utility and `variantOrder`. Nested variants are compared after their shared prefix.

## ❌ Incorrect

```tsx
<div className="text-white p-4 flex h-10 w-10" />
```

## ✅ Correct

```tsx
<div className="flex h-10 w-10 p-4 text-white" />
```

State variants stay after the unvariant utility in the same utility family.

```tsx
// Incorrect
<div className="hover:text-red-100 text-red-100 hover:bg-red-100 bg-red-100" />

// Correct
<div className="bg-red-100 hover:bg-red-100 text-red-100 hover:text-red-100" />
```

| Option | Values | Default | Description |
| --- | --- | --- | --- |
| `order` | Array of strings | Preset default | Class-order patterns from first to last. |
| `variantOrder` | Variant category array | `parent`, `sibling`, `base`, `structural`, `dark`, `state`, `attribute`, `responsive` | Order of non-arbitrary variant categories within a utility family. |
| `arbitraryVariantClassPosition` | `start`, `end`, `preserve` | `end` | Position of arbitrary variants such as `[&_svg]:w-72`. |
| `unknownClassPosition` | `start`, `end`, `preserve` | `end` | Position of classes Tailwind cannot identify. |
