# Publishing oxlint-plugin-nocpiun

## First release

Merge the workflow into `main` and wait for CI to pass. Use a clean checkout of that commit and an npm account with two-factor authentication enabled. For the first version (`0.1.0`), publish the tested tarball locally so the package has a settings page on npm.

```sh
npm login --registry=https://registry.npmjs.org/
npm ci
npm pack
npm run test:package
npm publish ./oxlint-plugin-nocpiun-0.1.0.tgz --access public --dry-run
npm publish ./oxlint-plugin-nocpiun-0.1.0.tgz --access public
```

Review the dry run before running the last command. Skip the `v0.1.0` tag push after publishing locally. The workflow rejects versions that already exist on npm.

## One-time setup for automated releases

1. In GitHub, create an environment named `npm` under **Settings ? Environments**. Under **Deployment branches and tags**, select **Selected branches and tags** and add a **Tag** rule for `v*`. Restrict who can create, update, or delete release tags with a repository ruleset.
2. When the next release is ready, open **Settings ? Trusted publishing** for [oxlint-plugin-nocpiun](https://www.npmjs.com/package/oxlint-plugin-nocpiun) on npm. Add GitHub Actions with the settings below. Enable direct publishing with `npm publish`. The workflow does not need a stored npm token or permission to run `npm dist-tag`.
3. Complete the first automated publish within two days of creating the trusted publisher. If it expires, delete it and create a new one. See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/).

| Field | Value |
| --- | --- |
| Organization or user | `nocpiun` |
| Repository | `oxlint-plugin-nocpiun` |
| Workflow filename | `publish.yml` |
| Environment | `npm` |

## Subsequent releases

From a clean, up-to-date `main` branch, choose one version bump and push the commit and its annotated tag together.

```sh
npm version patch
git push origin main --follow-tags
```

If `main` requires a pull request, run `npm version patch --no-git-tag-version` on a branch. Commit both package files, merge the PR, then tag the resulting commit on `main`. For example, if the merged version is `0.1.1`, run `git tag -a v0.1.1 -m v0.1.1` and `git push origin v0.1.1`.

| Release | Example version command | Example Git tag | npm channel |
| --- | --- | --- | --- |
| Patch | `npm version patch` | `v0.1.1` | `latest` |
| Minor | `npm version minor` | `v0.2.0` | `latest` |
| Beta | `npm version preminor --preid=beta` | `v0.2.0-beta.0` | `beta` |
| Release candidate | `npm version 0.2.0-rc.0` | `v0.2.0-rc.0` | `next` |

The examples start from `0.1.0`. To promote a prerelease, set the exact stable version, for example `npm version 0.2.0`. Push one release at a time.

## What the workflow checks

Only newly created `v*` tags start the release jobs. Each tag must match both package files and point to a commit on `main`. The workflow checks the npm registry, runs CI, installs the tarball in a temporary project, and verifies both entry points, type declarations, and Oxlint fixes. The publish job rebuilds the package and checks its SHA-256 against the tested tarball before publishing via OIDC. GitHub then generates release notes and marks beta and RC versions as prereleases.

Check the published version with `npm view oxlint-plugin-nocpiun dist-tags`. If npm succeeds but GitHub Release creation fails, use **Re-run failed jobs** on the original run. Re-running the full workflow will hit the duplicate-version check.
