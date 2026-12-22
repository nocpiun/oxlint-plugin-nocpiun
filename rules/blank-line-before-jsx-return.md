# `nocpiun/blank-line-before-jsx-return`

Leave a blank line before a JSX `return` and its leading comments when another statement precedes it in the same block. Each nested block and each `switch` case is checked independently. A `return` that starts a block or case needs no blank line.

The rule checks directly defined components with capitalized names and anonymous default exports. TypeScript assertions and `satisfies` preserve a direct definition. Functions passed to calls such as `memo`, `forwardRef`, custom wrappers and `map` are skipped.

Each return is checked separately. The rule follows JSX elements and fragments through conditional branches, logical expressions and explicit array elements. It skips non-JSX results such as `null` and `children`, function arguments and array spreads.

## Autofix

The fixer keeps trailing comments with the previous statement and leading comments with the return. It reports the missing blank line without applying a fix when the previous statement shares a line with `return` or when inserting a line could affect a directive. This includes ESLint and Oxlint `disable-next-line`, TypeScript `@ts-ignore` and `@ts-expect-error`, `prettier-ignore`, and coverage `ignore next` comments.

When fixing manually, put the blank line before the whole return block. Keep each directive immediately above its original target, which may be a leading comment or a line inside the JSX expression.

## ❌ Incorrect

```tsx
const Card = (() => {
  const title = getTitle();
  // Render the current title.
  return <h2>{title}</h2>;
}) satisfies React.FC;

function Panel() {
  if(isReady()) {
    track();
    return <Card />;
  }
  return null;
}

function Caption() {
  const title = "Build"; // eslint-disable-next-line no-warning-comments
  // TODO: Translate this title.
  return <h2>{title}</h2>;
}
```

## ✅ Correct

```tsx
const Card = (() => {
  const title = getTitle();

  // Render the current title.
  return <h2>{title}</h2>;
}) satisfies React.FC;

function Panel() {
  if(isReady()) {
    track();

    return <Card />;
  }
  return null;
}

function Empty() {
  if(isEmpty()) {
    return <span>Empty</span>;
  }
  return null;
}

const Wrapped = decorate(() => {
  const title = getTitle();
  return <h2>{title}</h2>;
});

function Caption() {
  const title = "Build";

  // eslint-disable-next-line no-warning-comments
  // TODO: Translate this title.
  return <h2>{title}</h2>;
}

function RenderHtml() {
  const ready = isReady();
  return renderToString(ready ? <Card /> : null) || "";
}
```

In `RenderHtml`, the JSX is an argument to `renderToString`. The function returns a string, so the rule leaves the spacing alone.
