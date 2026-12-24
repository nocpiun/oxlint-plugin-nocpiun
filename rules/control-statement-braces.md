# `nocpiun/control-statement-braces`

Use braces around the body of every `while`, `do...while`, `for`, `for...in`, `for...of`, and `for await...of` loop. This includes empty loops and loops whose body already starts on a new line.

Use braces around every branch of an `if` chain that contains `else` or `else if`. This includes a final `else if` with no trailing `else`. A standalone `if` may omit braces.

## ❌ Incorrect

```ts
if(disposed) item.dispose();
else store.add(item);

if(ready) {
  start();
} else if(pending) wait();

while(ready) advance();
do step(); while(pending);
for(const item of items) visit(item);
while(advance());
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

while(ready) {
  advance();
}

do {
  step();
} while(pending);

for(const item of items) {
  visit(item);
}

while(advance()) {
}
```

## Configuration and autofix

The stylistic preset enables this rule as an error. It reuses `no-restricted-syntax` from `oxlint-plugin-eslint` with its own selectors. Projects can configure `eslint-js/no-restricted-syntax` independently in `rules` or `overrides`.

Add missing braces manually. The preset uses `@stylistic/curly-newline` to expand single-line blocks such as `while(ready) { advance(); }`, including empty loop bodies and braced standalone `if` statements. It uses `@stylistic/brace-style` to keep `} else {` together. Run `oxlint --fix` again if the new lines need indentation.
