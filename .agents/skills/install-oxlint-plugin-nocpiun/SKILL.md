---
name: install-oxlint-plugin-nocpiun
description: Install and configure oxlint-plugin-nocpiun in a JavaScript or TypeScript project. Use for a fresh Oxlint setup, migrating an existing ESLint project to the nocpiun preset, or adding the preset to an existing Oxlint setup while preserving project rules.
---

# Install oxlint-plugin-nocpiun

Work in the target project. Install the shared preset from `oxlint-plugin-nocpiun/config` and verify it against the project's files.

## Inspect the project

- Locate the package that owns linting. Check workspace boundaries, lockfiles, `packageManager`, Node versions, source files, scripts, CI, hooks and editor settings. Use the existing package manager and dependency conventions.
- Find active ESLint and Oxlint configs, including nested configs, package fields, shared presets, ignore files and CLI flags. A transitive ESLint dependency alone does not establish a lint setup.
- Infer features per workspace from actual dependencies and usage. Keep differing environments scoped. Avoid imposing a frontend preset on a backend package.
- If already configured, reuse the existing preset call, project overrides and previous choices. Avoid duplicate configs, scripts and plugins. A repeat run with no changes needs no new decision.

## Check compatibility before installing

Before changing dependencies or migrating configs, check the candidate release's Node requirements, Oxlint range and all other peers against the target workspace's manifest and resolved versions. For npm, start with

```sh
npm view oxlint-plugin-nocpiun@latest version engines peerDependencies peerDependenciesMeta --json
```

Check optional peers too. If `tailwindcss` is absent, leave it absent. If the release requires `tailwindcss@^4` and the project uses v3, npm can reject the install even with `tailwind: false`. That option only controls linting.

Keep the project's Tailwind version. If the latest release conflicts, repeat the check with a specific version in place of `latest`. Select a compatible release that exports the preset and specify that version when installing. If none fits, report the conflicting versions and stop before modifying the project. Do not bypass peer checks with `--force` or `--legacy-peer-deps`.

## Choose the installation path

1. **No linter** — Install Oxlint and the preset together. Create the config and a `lint` script that runs `oxlint .` from the package root. Go straight to verification after configuring the preset.
2. **ESLint** — First read [Migration and rule precedence](references/migration.md). Capture the original configuration and migrate to a working Oxlint baseline before adding the preset. Keep the original setup available until verification. Include any existing Oxlint settings in the baseline.
3. **Oxlint only** — Read [Migration and rule precedence](references/migration.md) and start from the existing effective configuration.
4. **Other tools** — Preserve unrelated lint and formatting tasks. Add Oxlint alongside them without overwriting the existing `lint` command.

Install missing packages as local development dependencies and reuse compatible versions. For a fresh npm project compatible with the latest preset and Oxlint 1.x, run

```sh
npm install -D oxlint@^1.78.0 oxlint-plugin-nocpiun
```

## Configure the preset

Use one discoverable `oxlint.config.ts` or `oxlint.config.mts` per config root. Start with the smallest applicable option set. For example, a TypeScript Next.js app using Tailwind v4 might use

```ts
import nocpiun from "oxlint-plugin-nocpiun/config";

export default nocpiun({
  nextjs: true,
  tailwind: true,
  tailwindEntrypoint: "src/styles.css"
});
```

| Project evidence | Preset options |
| --- | --- |
| JavaScript only | Set `typescript: false`. TypeScript defaults to enabled. |
| React | Set `react: true`. Accessibility checks follow React unless explicitly disabled with `a11y: false`. |
| Next.js | Set `nextjs: true`. It already enables React and the Node environment. |
| Node.js service, CLI or Node-specific package | Set `node: true` for Node rules. Running a build tool with Node alone is insufficient. |
| Tailwind | Set `tailwind: true` when the selected release supports the project's Tailwind version. For v4, use the actual CSS entrypoint relative to the lint working directory for unknown-class detection. Omit the path if unavailable. |
| Code style | Keep the default `stylistic: true` unless the project or user explicitly excludes style checks. |

The preset loads its bundled plugins. Install additional dependencies only for checks the project still needs.

## Resolve rules once

Compare the original effective rules with the installed preset **before applying project rules**. Include every workspace, matching file override, rule enabled by a default or explicit Oxlint category, and explicit `off` value. Always retain project-only rules with their settings and scopes. Enable preset-only rules in their intended scopes.

If the same rule applies on both sides, summarize the overlaps with a few examples. Ask **one question for the whole installation** in the user's language, unless they already chose a policy.

> For all overlapping rules across this project, should I keep the project's settings or use the nocpiun preset's settings?

Wait for the answer before resolving overlaps. Use that choice for all files, packages and later discoveries in this task. Never ask per rule. Skip the question when no rules overlap. Apply the [merge procedure](references/migration.md#merge-by-scope) to keep the selected severity and all options. Apply the same policy to any remaining ESLint checks so the losing settings cannot still run there.

## Verify and hand off

- Update the lint commands and their callers, preserving file coverage, warning thresholds and unrelated checks. Keep any necessary ESLint fallback in the normal lint path.
- Run the local `oxlint --print-config`, check `oxlint --debug files` and lint representative files in each scope. Verify a project-only rule, a preset-only rule, a shared rule and relevant overrides where present. Check ignored paths and inline suppressions.
- Run the actual project lint script without `--fix`. Distinguish configuration failures from existing source violations. Avoid bulk edits or weakening rules to obtain a clean run.
- Review the diff, including the lockfile. Report the enabled features, conflict policy, preserved checks, remaining ESLint dependencies and any gaps. Explain how to run lint.
