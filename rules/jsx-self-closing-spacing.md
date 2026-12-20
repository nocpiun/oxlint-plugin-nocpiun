# `nocpiun/jsx-self-closing-spacing`

Requires one space before `/>` on tags without props, as in `<Spinner />`. Tags with props place `/>` directly after the last prop, as in `<Input disabled/>`.

The rule applies to single-line and multiline JSX tags. It preserves the newline after a line comment.

## ❌ Incorrect

```tsx
<Spinner/>
<Input disabled />
```

## ✅ Correct

```tsx
<Spinner />
<Input disabled/>
```
