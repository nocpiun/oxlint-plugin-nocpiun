# oxlint-plugin-nocpiun

Oxlint ruleset for my projects.

## Usage

I share a base configuration across my JavaScript and TypeScript projects and enable Node.js, React, or Next.js rules as needed. Each project installs just `oxlint` and `oxlint-plugin-nocpiun`. The preset loads the third-party plugins automatically.

```sh
npm install -D oxlint@^1.78.0 oxlint-plugin-nocpiun
```

I keep project-specific settings in a single `oxlint.config.ts` at the project root. CommonJS projects can use `oxlint.config.mts`.

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun();
```

| Project | Configuration |
| --- | --- |
| JavaScript only | `nocpiun({ typescript: false })` |
| JavaScript / TypeScript | `nocpiun()` |
| Node.js ESM | `nocpiun({ node: true })` |
| React | `nocpiun({ react: true })` |
| Next.js / Vinext | `nocpiun({ nextjs: true })` |

Run `npx oxlint .` to check the project or `npx oxlint --fix .` to apply fixes. For existing projects, it helps to review fixes one directory at a time. Use `--deny-warnings` to make warnings fail CI.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `typescript` | `true` | Applies TypeScript rules to `.ts`, `.tsx`, `.mts`, and `.cts` files. Imports containing only inline type specifiers must use `import type`. |
| `stylistic` | `true` | Checks formatting, method chains, multiline conditions, and JSX closing tags. |
| `node` | `false` | Enables the Node.js environment and requires ES modules and the `node:` prefix for built-in imports. |
| `react` | `false` | Enables the browser environment and checks React, JSX, and Hooks. |
| `nextjs` | `false` | Enables Next.js and React rules and both the browser and Node.js environments. Set `node: true` separately to enforce Node.js import rules. |
| `a11y` | Follows React | Set to `false` to disable JSX accessibility checks in React projects. |
| `tailwind` | `false` | Enables the Tailwind class-order rule. |
| `tailwindEntrypoint` | `undefined` | Optional Tailwind v4 CSS entrypoint used to identify unknown classes. It does not enable the rule. |

Project-specific `rules` take precedence over the preset. The configuration also accepts additional `ignorePatterns`, `overrides`, `plugins`, and `jsPlugins`, along with `env` and `settings`.

The preset ignores `node_modules/`, `dist/`, and `build/` at any depth. React projects also ignore `components/ui/`. Next.js projects additionally ignore `.next/` and `.vinext/`.

For a Tailwind CSS v4 project, set `tailwind: true`. Pass the CSS file that imports Tailwind when you want the rule to distinguish unknown classes from Tailwind classes.

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun({
  nextjs: true,
  tailwind: true,
  tailwindEntrypoint: "src/app/globals.css"
});
```

Oxlint's default `correctness` category is disabled and rules are selected individually. The shared defaults allow explicit `any`. In React projects, `react/display-name` is off and `react/no-children-prop` is on.

For example, a Next.js project can disallow explicit `any`, require component display names, and restrict imports from `auth` in the user and comment services.

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun({
  nextjs: true,
  ignorePatterns: ["components/animations/**", "generated/**"],
  rules: {
    "typescript/no-explicit-any": "error",
    "react/display-name": "error",
    "nocpiun/multiline-condition": ["error", { maxLength: 100, allowGroups: true }]
  },
  overrides: [{
    files: ["lib/services/user/**", "lib/services/comment/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{ regex: "(^|/)auth(/|$|\\.)" }]
      }]
    }
  }]
});
```

A component library can add its own rules alongside the shared ones. This example loads `prefer-clsx` from `./oxlint-plugins/prefer-clsx.mjs` in the library.

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun({
  react: true,
  jsPlugins: [{ name: "local", specifier: "./oxlint-plugins/prefer-clsx.mjs" }],
  rules: {
    "local/prefer-clsx": "warn",
    "react/no-children-prop": "off"
  }
});
```

## Custom rules

These rules cover JSX spacing, inline prop types, React component declarations, multiline conditions, ternary expressions, and multiline TypeScript type expressions.

| Rule | Default severity | Enabled when |
| --- | --- | --- |
| `nocpiun/jsx-self-closing-spacing` | error | React and stylistic rules are enabled |
| `nocpiun/prefer-inline-component-props` | warn | React and TypeScript rules are enabled |
| `nocpiun/prefer-function-component` | error | React rules are enabled |
| `nocpiun/multiline-condition` | warn | Stylistic rules are enabled |
| `nocpiun/multiline-ternary` | error | Stylistic rules are enabled |
| `nocpiun/multiline-ternary-parens` | error | Stylistic rules are enabled |
| `nocpiun/multiline-type-parens` | error | Stylistic rules are enabled |

**jsx-self-closing-spacing** requires one space before `/>` on tags without props, as in `<Spinner />`. On tags with props, place `/>` directly after the last prop, as in `<Input disabled/>` or `<Button {...props}/>`. The same rule applies to single-line and multiline tags. It preserves the newline after a line comment.

**prefer-inline-component-props** prefers inline prop types for functions that return JSX and whose names start with an uppercase letter. It also checks functions assigned to variables with uppercase initials.

The rule only considers unexported, top-level object type aliases and interfaces that contain only simple properties and are used once. It skips inherited, generic, recursive, and shared types, as well as declarations containing `ref`, `this`, or `typeof`. It applies an automatic fix only when the type declaration immediately precedes the top-level component and can safely move into the parameter list.

```tsx
export function Card({ title }: { title: string }) {
  return <h2>{title}</h2>;
}
```

**prefer-function-component** requires directly exported React components to use function declarations. It reports exported arrow functions, function expressions, and React class components, including class expressions assigned to exported variables. Components wrapped in a call such as `memo(...)` are left alone because the exported value is the wrapper. Unexported components are also left alone.

**multiline-condition** checks `if` conditions that use `&&` or `||`. If the condition already spans multiple lines or its closing parenthesis falls past column `maxLength`, the rule puts each logical operator at the start of a continuation line. It preserves explicit grouping with parentheses. If the condition contains comments, the rule reports violations without applying a fix.

- `maxLength` defaults to `80`. Set it to `0` to check only conditions that already span multiple lines.
- `indent` sets the number of extra spaces for continuation lines. It defaults to `2`.
- `allowGroups` defaults to `false`. Set it to `true` to keep tests that already share a line in a multiline condition together.

```ts
if(
  !thread
  || thread.length > maxThreadLength
  || (locked && !isAdmin)
) return;
```

**multiline-ternary** puts `?` and `:` at the start of continuation lines. It indents them by two spaces when the condition follows other code on the same line. If the condition starts its own line, the operators align with it, even when a block comment precedes the condition. Chained alternatives share the same indentation. In JSX, a multiline ternary starts on the line after `{` and ends on the line before `}`. Single-line ternaries stay on one line. In TypeScript conditional types, the rule moves a trailing operator to the next line without splitting inline branches.

```tsx
{
  loading
  ? <Spinner />
  : isOidc
  ? <OidcLogin />
  : <PasswordLogin />
}
```

**multiline-ternary-parens** wraps the whole ternary when any part spans multiple lines. The condition starts one level deeper on the next line, and the closing parenthesis starts its own line. Directly nested branches share the outer pair. Single-line ternaries, JSX expression containers and TypeScript conditional types are exempt.

Parentheses are optional when the ternary is a standalone statement. A sole argument can use the call's parentheses. Array elements and arguments in calls with multiple arguments need their own pair. When adding parentheses, the fixer keeps leading comments inside the pair.

```ts
const label = (
  pending
  ? "loading"
  : ready
  ? "ready"
  : "idle"
);

setValue(
  ready
  ? "yes"
  : "no"
);

setField(
  key,
  (
    /* cache */ ready
    ? first
    : last
  )
);

ready
? accept()
: reject();
```

**multiline-type-parens** wraps multiline TypeScript union and intersection expressions in parentheses. It handles expressions such as `A | B`, `A & B`, and `A | B & C` in type aliases, properties, parameters, return types, and nested type positions. Type expressions inside generic arguments such as `Promise<A | B>` are excluded. Single-line expressions and already parenthesized expressions are unchanged. Expressions containing comments are reported without an automatic fix.

```ts
export type Value = (
  A
  | B
  & C
);
```

The two ternary rules can be disabled independently. When both parentheses and operator placement need fixing, run Oxlint again to check for remaining issues.

To use just the custom rules, register the plugin directly in `.oxlintrc.json`.

```json
{
  "jsPlugins": ["oxlint-plugin-nocpiun"],
  "rules": {
    "nocpiun/jsx-self-closing-spacing": "error",
    "nocpiun/prefer-inline-component-props": "warn",
    "nocpiun/prefer-function-component": "error",
    "nocpiun/multiline-condition": "warn",
    "nocpiun/multiline-ternary": "error",
    "nocpiun/multiline-ternary-parens": "error",
    "nocpiun/multiline-type-parens": "error"
  }
}
```

## Third-party rules

The preset resolves plugin paths automatically. Built-in rules use Oxlint's native namespaces. Use the following namespaces to configure third-party rules.

| Namespace | Plugin and purpose |
| --- | --- |
| `@stylistic` | `@stylistic/eslint-plugin` enforces two-space indentation, double quotes, semicolons, type member delimiters, and line breaks. Strings containing double quotes may use single quotes or backticks to avoid escaping them. |
| `antfu` | `eslint-plugin-antfu` keeps a method chain on one line or puts each call on its own line. |
| `import-js` | `eslint-plugin-import` orders type imports, built-in modules, and external dependencies. |
| `legibility` | `oxlint-plugin-legibility` suggests guard clauses. |
| `react-js` | `eslint-plugin-react` checks JSX closing bracket placement and props destructuring. |
| `react-effects` | `eslint-plugin-react-you-might-not-need-an-effect` is available in React projects. Its rules are off by default. |
| `eslint-js` | The preset loads `oxlint-plugin-eslint` when project rules or overrides reference a rule such as `eslint-js/no-restricted-syntax`. |

`eslint-plugin-react` provides `react/function-component-definition`, which can require function declarations, but it does not express this rule's exported-only and wrapper boundaries. It also has no rule that bans every React class component. `react/prefer-stateless-function` only covers classes that could be stateless, so it is not an equivalent replacement.

### Tailwind rules

The preset enables `nocpiun/tailwind-class-order` at error severity. Its default order covers common Tailwind utility groups. Project-specific `rules` can replace that order with the sequence your project uses.

```ts
export default nocpiun({
  tailwind: true,
  tailwindEntrypoint: "src/styles.css",
  rules: {
    "nocpiun/tailwind-class-order": ["error", {
      order: [
        "container",
        "flex",
        "grid",
        "h-*",
        "w-*",
        "bg-*",
        "p-*",
        "text-*"
      ],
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

The `order` array is read from left to right. An entry without `*` matches one exact class. An entry with `*` matches the rest of that class family. For example, `h-*` matches `h-1` and `h-screen`. Patterns without a variant prefix also match variants such as `hover:bg-sky-700` by their base utility. Classes in the same utility family use `variantOrder` after the utility order. Nested variants are compared after their shared prefix, so `dark:hover:w-1` comes before `dark:sm:w-1` when state variants precede responsive variants. Arbitrary variants such as `[&_svg]:w-72` can be moved independently.

| Option | Values | Default | Description |
| --- | --- | --- | --- |
| `order` | Array of strings | Preset default | Defines the class-order patterns from first to last. |
| `variantOrder` | Variant category array | `parent`, `sibling`, `base`, `structural`, `dark`, `state`, `attribute`, `responsive` | Defines the order of non-arbitrary variant categories within one utility family. Unlisted variants follow the configured categories and keep their relative order. |
| `arbitraryVariantClassPosition` | `start`, `end`, `preserve` | `end` | Moves arbitrary variants such as `[&_svg]:w-72` to the start or end, or keeps them in place. |
| `unknownClassPosition` | `start`, `end`, `preserve` | `end` | Moves classes that Tailwind cannot identify to the start or end, or keeps them in place. |

Classes that are not in `order` and are recognized by Tailwind are left in their existing slots. Arbitrary variants follow `arbitraryVariantClassPosition`. Without `tailwindEntrypoint`, unknown-class positioning is skipped because the rule cannot distinguish an omitted Tailwind utility from a custom class.

## Development

- `npm run build` compiles the package to ESM and generates TypeScript declarations.
- `npm run typecheck` checks types without emitting files.
- `npm test` builds the package, then runs Vitest against the Oxlint CLI to test the individual rules and the shared configuration.
- `npm test -- tests/multiline-condition.test.mjs` runs only the specified test file.
- `npm run lint` builds the package and checks this repository with its own Node.js preset.
- `npm pack` followed by `npm run test:package` tests the tarball in a temporary project.

See the [publishing guide](https://github.com/nocpiun/oxlint-plugin-nocpiun/blob/main/.github/RELEASING.md) for the initial npm setup, version tags, and release commands.

## License

[MIT](./LICENSE)
