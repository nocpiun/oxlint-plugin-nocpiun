# Migration and rule precedence

## Preserve the baseline

For an existing Oxlint setup, capture `oxlint --print-config` and the linted files at each config root before making changes. Account for `extends`, enabled plugins, CLI flags and matching overrides in each file scope. Oxlint enables `correctness` at `warn` by default even when `categories` is absent. Record the effective rules and severities from both implicit and explicit categories, including any narrower exceptions.

If ESLint is absent, skip to [Compare rules](#compare-rules). Otherwise preserve both sets of checks.

For ESLint, record the effective config before changing dependencies or commands.

1. Inspect flat configs, legacy `.eslintrc*`, `package.json#eslintConfig`, inherited presets, local plugins and file-specific overrides. Capture `eslint --print-config <file>` for representative source, test and workspace files with the project's local CLI. Record ignored paths, inline directives, environments, globals, settings, processors, parser options and type-aware checks.
2. Install a compatible Oxlint locally. For a flat config, use [@oxlint/migrate](https://github.com/oxc-project/oxlint-migrate) with the version matching Oxlint. Write to an unused scratch file in the config directory. For example, with Oxlint 1.99.0 and an npm project, run

   ```sh
   npx @oxlint/migrate@1.99.0 eslint.config.mjs --details --output-file migration.json
   npx oxlint -c migration.json src/example.ts
   ```

   Substitute the actual config and source paths. For type-aware rules, include `--type-aware` and the matching `oxlint-tsgolint` dependency where supported. For legacy configs, reconstruct the file scopes and effective rules manually or convert a temporary copy to flat config first.
3. Compare the draft and diagnostics with the original. Restore omissions, especially explicit `off` entries. Check option compatibility, plugin aliases, exclusions, glob bases and suppression IDs. Migrate `.eslintignore` patterns and preserve their working directory and negations. Verify nested configs separately because `-c` disables nested discovery. Keep the draft separate from any active Oxlint config.
4. Prefer equivalent native rules. For remaining rules, use compatible JavaScript plugins. The preset registers `eslint-js` when a project supplies an `eslint-js/*` rule through `rules` or `overrides`. Check support for the exact rule and options.
5. Keep ESLint running for anything Oxlint cannot reproduce, including unsupported processors or file types. Scope that fallback to the remaining checks and files, retain its dependencies and wire it into local and CI lint commands. Avoid duplicate or conflicting diagnostics. If equivalence cannot be established, keep the original checks active and report the gap.

## Compare rules

After the baseline works, add the [compatible release](../SKILL.md#check-compatibility-before-installing) of `oxlint-plugin-nocpiun`. Inspect the installed preset from the target package. Substitute the feature options selected for that package.

```sh
node --input-type=module -e "import nocpiun from 'oxlint-plugin-nocpiun/config'; console.log(JSON.stringify(nocpiun({ react: true }), null, 2))"
```

Compare both `rules` and `overrides[].rules` by effective file scope. Resolve aliases by implementation and supported options. For example, `@typescript-eslint/no-explicit-any` maps to `typescript/no-explicit-any`, and ESLint's `import/order` can use the preset's `import-js/order`. Check core formatting rules such as `quotes` against `@stylistic/quotes`. Similar names alone do not establish equivalence.

Treat a rule as shared where both sides configure it for the same files, including category-enabled rules, inherited settings and explicit rule disables. The preset sets `categories.correctness` to `off`. This disables the category default without explicitly disabling every member rule. Show representative differences before asking the single policy question in [SKILL.md](../SKILL.md#resolve-rules-once).

## Merge by scope

Under either policy, preserve checks that only the project's categories enabled. Restore the category when it covers the same rules and files, or specify the affected rules individually if the plugin set or scope changes.

- **Project wins** — Pass the project's original severity, options and explicit disables through `nocpiun({ ...features, rules, overrides })` using the mapped IDs. Where a preset rule overrides a project category, set the project's effective rule explicitly in that scope. Preserve narrower overrides and their order.
- **Preset wins** — Remove competing project entries only in overlapping scopes, including later overrides and alternative IDs. Leave the preset's own entries in place. Preserve project settings everywhere else.

For example, Oxlint's default `correctness` category warns on both `no-unreachable` and `no-unused-vars`. Preserve the `no-unreachable` warning under either policy. Restoring the category alone leaves the preset's explicit `no-unused-vars` error in effect. For project priority, also set `"no-unused-vars": "warn"`. Verify both diagnostics on representative files after merging.

If the project sets `prefer-const` to `warn` globally and the preset sets it to `error` only for TypeScript, project priority keeps `warn` everywhere. With preset priority, move the project setting into a JavaScript override so the preset still checks TypeScript at `error`. A global project entry would suppress the preset's TypeScript override.

```ts
export default nocpiun({
  overrides: [{
    files: ["**/*.{js,jsx,mjs,cjs}"],
    rules: { "prefer-const": "warn" }
  }]
});
```

Adapt these globs to preserve all the project's remaining file types.

Pass supported `plugins`, `jsPlugins`, `settings`, `env` and `ignorePatterns` to the factory. Reuse each plugin registration once. Merge any retained `categories`, `globals` and `options` onto the returned object. Preserve nested values, ordered overrides and relative paths. Review the preset's default ignores, particularly React's `**/components/ui/**`, so previously linted files stay covered.

Keep one active Oxlint config per scope. Update scripts, staged-file commands and CI without dropping flags, file patterns or fallback checks. Switch off redundant ESLint tasks and remove unused dependencies only after verification. Clean up only the temporary files created during migration.
