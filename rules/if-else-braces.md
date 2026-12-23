# `nocpiun/if-else-braces`

Use braces around every branch of an `if` chain that contains `else` or `else if`. This includes a final `else if` with no trailing `else`. A standalone `if` may omit braces.

## ❌ Incorrect

```ts
if(disposed) item.dispose();
else store.add(item);

if(ready) {
  start();
} else if(pending) wait();
```

## ✅ Correct

```ts
if(self) throw new Error();

if(disposed) {
  item.dispose();
} else {
  store.add(item);
}

if(ready) {
  start();
} else if(pending) {
  wait();
}
```

## Configuration and autofix

The stylistic preset enables this rule as an error. It reuses `no-restricted-syntax` from `oxlint-plugin-eslint` with its own selectors. Projects can configure `eslint-js/no-restricted-syntax` independently in `rules` or `overrides`.

Add missing braces manually. The preset also uses `@stylistic/brace-style` to keep `} else {` together and `@stylistic/curly-newline` to expand braced branches, including standalone `if` blocks. Run `oxlint --fix` again if the new lines need indentation.
