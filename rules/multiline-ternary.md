# `nocpiun/multiline-ternary`

Places `?` and `:` at the start of continuation lines. Chained alternatives share the same indentation.

In JSX, a multiline ternary starts after `{` and ends before `}`. Single-line ternaries stay unchanged. TypeScript conditional types are supported without splitting inline branches.

## ❌ Incorrect

```ts
const label = ready ?
  "ready" :
  "idle";
```

## ✅ Correct

```ts
const label = ready
  ? "ready"
  : "idle";
```

The same layout applies to JSX.

```tsx
{
  loading
  ? <Spinner />
  : isOidc
  ? <OidcLogin />
  : <PasswordLogin />
}
```
