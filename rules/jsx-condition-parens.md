# `nocpiun/jsx-condition-parens`

When you conditionally render a JSX child with `&&`, wrap multiple checks together in parentheses. The child can be any expression, including a function call or a string. A single check such as `count > 0` or `user?.active` needs no parentheses.

Both result branches of a ternary can supply a JSX child. Parentheses, TypeScript `as`, `satisfies` and non-null assertions preserve that context. The ternary test and arguments passed to functions do not inherit it.

The rule also checks expressions ending in a JSX element or fragment outside JSX children, including return values and props.

## ❌ Incorrect

```tsx
<section>
  {user && user.active && <Badge />}
  {a && b && renderItem()}
  {showPlaceholder ? null : ready && visible && renderItem()}
  {a && b && "ready"}
  {a || b && <Card />}
  {ready && !loading && hasAccess() && <Panel />}
  {(owner || admin) && enabled && <Controls />}
</section>
```

## ✅ Correct

```tsx
<section>
  {(user && user.active) && <Badge />}
  {(a && b) && renderItem()}
  {showPlaceholder ? null : (ready && visible) && renderItem()}
  {(a && b) && "ready"}
  {(a || b) && <Card />}
  {(ready && !loading && hasAccess()) && <Panel />}
  {((owner || admin) && enabled) && <Controls />}
  {count > 0 && <List />}
</section>
```

For `a || b && <Card />`, choose the grouping manually. Use `(a || b) && <Card />` to render the card when either check passes. Use `a || (b && <Card />)` to preserve the original behavior, which returns `a` when it is truthy.

The fixer inserts parentheses around the condition and preserves comments. If a leading `(` could join two statements across a line break, the rule reports the issue and skips the fix.
