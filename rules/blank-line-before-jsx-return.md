# `nocpiun/blank-line-before-jsx-return`

Leave a blank line before a component's top-level JSX `return` when another statement precedes it. The fixer keeps leading comments with the `return` and leaves trailing comments on the previous statement.

If inserting a blank line would change the target of an `eslint-disable-next-line` or `oxlint-disable-next-line` directive, the rule reports the missing blank line without applying a fix. This includes block comments inside the preceding statement.

Move the directive to its own line immediately above the line it already targets. Leave a blank line before the directive. If the target is a comment such as `// TODO`, keep the directive directly above that comment.

The rule checks capitalized function declarations and variables, anonymous default exports, and render functions passed to `memo` or `forwardRef`. TypeScript wrappers such as `satisfies` and `as` preserve the component check.

## ❌ Incorrect

```tsx
const Card = (() => {
  const title = getTitle();
  // Render the current title.
  return <h2>{title}</h2>;
}) satisfies React.FC;

function Panel() {
  const ready = isReady();
  return ready ? <Card /> : null;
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
  const ready = isReady();

  return ready ? <Card /> : null;
}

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
