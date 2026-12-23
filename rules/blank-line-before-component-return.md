# `nocpiun/blank-line-before-component-return`

Leave a blank line before each `return` and its leading comments when another statement precedes it in the same block. Each nested block and each `switch` case is checked independently. The first statement in a block or case needs no blank line.

The rule checks every return in a [function component](../README.md#react-component-detection), including `return null`, `return undefined` and bare `return`. Each return belongs to its innermost function. Helpers and callbacks inside a component are checked only if the plugin identifies them as components themselves.

For recognized wrappers such as `memo(forwardRef(...))`, the rule checks the inline render function once. It skips comparator callbacks and class methods. It does not follow references such as `memo(renderItem)` back to their definitions.

## Autofix

The fixer keeps trailing comments with the previous statement and leading comments with the return. It reports without editing when the statements share a line or an edit could shift a directive. This covers ESLint and Oxlint `disable-next-line`, TypeScript `@ts-ignore` and `@ts-expect-error`, `prettier-ignore`, and `ignore next` comments for Istanbul, V8, c8 and Node.js.

When fixing manually, insert the blank line before the whole return block. Keep each directive immediately above its original target, which may be a leading comment or a line inside the returned expression. If a blank line falls inside a counted range, adjust the count to preserve every covered line. For example, change `/* node:coverage ignore next 2 */` to `/* node:coverage ignore next 3 */` when adding one line inside that range.

## ❌ Incorrect

```tsx
import { memo } from "react";

const Card = memo(() => {
  const title = getTitle();
  // Render the current title.
  return <h2>{title}</h2>;
});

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
import { memo } from "react";

const Card = memo(() => {
  const title = getTitle();

  // Render the current title.
  return <h2>{title}</h2>;
});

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
