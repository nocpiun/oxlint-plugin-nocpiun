# `nocpiun/multiline-condition`

Checks `if` conditions using `&&` or `||`. When a condition spans multiple lines or exceeds `maxLength`, logical operators start continuation lines.

The rule preserves explicit grouping. Conditions containing comments are reported without an automatic fix.

Options:

- `maxLength` defaults to `80`. Set it to `0` to check only conditions that already span multiple lines.
- `indent` defaults to `2` and controls continuation indentation.
- `allowGroups` defaults to `false`. Set it to `true` to preserve groups that share a line.

## ❌ Incorrect

```ts
if(
  !thread || thread.length > maxThreadLength
  || locked
) return;
```

## ✅ Correct

```ts
if(
  !thread
  || thread.length > maxThreadLength
  || locked
) return;
```
