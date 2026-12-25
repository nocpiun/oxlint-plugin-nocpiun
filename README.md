# oxlint-plugin-nocpiun

Oxlint ruleset for my projects.

## Install

```sh
npm install -D oxlint@^1.78.0 oxlint-plugin-nocpiun
```

### Install with an agent

To let an agent set up the preset, install the [project skill](./.agents/skills/install-oxlint-plugin-nocpiun/SKILL.md) from your project's root.

```sh
npx skills add nocpiun/oxlint-plugin-nocpiun
```

Ask your agent to use `install-oxlint-plugin-nocpiun`. It sets up Oxlint or migrates your existing ESLint configuration, keeps project-only rules, and asks once which settings to use for overlapping rules.

## Usage

Create `oxlint.config.ts` in the project root.

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun({
  react: true
});
```

The preset resolves its external plugins automatically. Projects only need to configure the features they use.

```sh
npx oxlint .
npx oxlint --fix .
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `typescript` | `true` | Enables TypeScript rules. |
| `stylistic` | `true` | Enables formatting, chaining, and multiline layout rules. |
| `node` | `false` | Enables Node.js rules and `node:` imports. |
| `react` | `false` | Enables React, JSX, and Hooks rules. |
| `nextjs` | `false` | Enables Next.js, React, browser, and Node.js rules. |
| `a11y` | Follows `react` | Enables JSX accessibility rules. |
| `tailwind` | `false` | Enables Tailwind class ordering. |
| `tailwindEntrypoint` | | Optional Tailwind v4 CSS entrypoint used to identify unknown classes. It does not enable the rule. |

Project-specific `rules`, `overrides`, `ignorePatterns`, `plugins`, and `jsPlugins` take precedence over the preset.

## Rules

| Rule | Description | Default | Enabled when |
| --- | --- | --- | --- |
| [`blank-line-before-component-return`](./rules/blank-line-before-component-return.md) | Separate component returns and their leading comments from preceding statements. | error | React and stylistic rules |
| [`control-statement-braces`](./rules/control-statement-braces.md) | Require braces around loop bodies and every branch of an `if`/`else` chain. | error | Stylistic rules |
| [`jsx-condition-parens`](./rules/jsx-condition-parens.md) | Parenthesize compound conditions before `&&` in JSX. | error | React and stylistic rules |
| [`jsx-self-closing-spacing`](./rules/jsx-self-closing-spacing.md) | Enforce JSX self-closing tag spacing. | error | React and stylistic rules |
| [`prefer-inline-component-props`](./rules/prefer-inline-component-props.md) | Inline simple private component prop types. | warn | React and TypeScript rules |
| [`prefer-function-component`](./rules/prefer-function-component.md) | Require function declarations for direct component exports and disallow React classes. | error | React rules |
| [`multiline-condition`](./rules/multiline-condition.md) | Format multiline logical conditions. | warn | Stylistic rules |
| [`multiline-ternary`](./rules/multiline-ternary.md) | Format multiline ternary operators. | error | Stylistic rules |
| [`multiline-ternary-parens`](./rules/multiline-ternary-parens.md) | Wrap multiline ternary expressions. | error | Stylistic rules |
| [`multiline-union-type`](./rules/multiline-union-type.md) | Wrap direct multiline type-alias unions. | error | Stylistic rules |
| [`tailwind-class-order`](./rules/tailwind-class-order.md) | Enforce configured Tailwind class and variant order. | error | `tailwind: true` |

### React component detection

The three component rules use [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) to identify components. Its detection can include functions that return only `null` or mix JSX with other values. It may miss functions wrapped in `as` or `satisfies` expressions.

The plugin recognizes `memo` and `forwardRef`. For other wrappers or local aliases, pass `settings: { componentWrapperFunctions: ["observer", "cache"] }` to the preset.

### Standalone plugin

To register only the custom rules, use the plugin directly.

```json
{
  "jsPlugins": ["oxlint-plugin-nocpiun"],
  "rules": {
    "nocpiun/multiline-condition": "warn",
    "nocpiun/multiline-ternary": "error"
  }
}
```

## Included external rules

The preset loads these external plugins and configures the listed rules.

| Namespace | Package | Configured rules |
| --- | --- | --- |
| `@stylistic` | `@stylistic/eslint-plugin` | `indent`, `semi`, `quotes`, `keyword-spacing`, `brace-style`, `curly-newline`, `object-curly-newline`, `exp-list-style`, `arrow-parens`, `implicit-arrow-linebreak`, `nonblock-statement-body-position`, `no-multiple-empty-lines`, `no-trailing-spaces`, `operator-linebreak`, `member-delimiter-style`, `jsx-wrap-multilines`, `jsx-function-call-newline` |
| `antfu` | `eslint-plugin-antfu` | `consistent-chaining` |
| `import-js` | `eslint-plugin-import` | `order` |
| `legibility` | `oxlint-plugin-legibility` | `prefer-guard-clauses`; `no-trivial-wrapper-functions` and `no-unmatched-comments` are `off` |
| `react-js` | `eslint-plugin-react` | `jsx-uses-vars`, `jsx-closing-bracket-location`, `jsx-closing-tag-location`, `no-deprecated`, `prop-types`, `require-render-return`, `destructuring-assignment`; `jsx-handler-names` is `off` |
| `react-effects` | `eslint-plugin-react-you-might-not-need-an-effect` | `no-derived-state`, `no-chain-state-updates`, `no-event-handler`, and `no-adjust-state-on-prop-change` are `off` |
| `eslint-js` | `oxlint-plugin-eslint` | Registered when a project configures an `eslint-js/*` rule. |

[`nocpiun/control-statement-braces`](./rules/control-statement-braces.md) reuses the `no-restricted-syntax` implementation from `oxlint-plugin-eslint` under its own rule ID. Project selectors and file overrides for `eslint-js/no-restricted-syntax` leave brace checks intact.

Oxlint's native namespaces are also configured when applicable, including `typescript`, `react`, `nextjs`, `jsx-a11y`, `import`, `eslint`, and `unicorn`.

## Development

```sh
npm run typecheck
npm test
npm run lint
```

## License

[MIT + NO CLAUDE (MITNC-1.0)](./LICENSE)
