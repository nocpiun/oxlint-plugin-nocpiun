import assert from "node:assert/strict";
import { appendFileSync, readFileSync } from "node:fs";
import semver from "semver";

const { name, version, publishConfig } = JSON.parse(readFileSync("package.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
assert.equal(process.env.GITHUB_REF_NAME, `v${version}`, "Git tag must match package.json");
assert.equal(lock.version, version, "Update package-lock.json with npm version");
assert.equal(lock.packages[""].version, version, "Lockfile root version mismatch");

const match = /^\d+\.\d+\.\d+(?:-(beta|rc)\.\d+)?$/.exec(version);
assert.ok(match && semver.valid(version), "Expected X.Y.Z, X.Y.Z-beta.N or X.Y.Z-rc.N");
const channel = { beta: "beta", rc: "next" }[match[1]] ?? "latest";

const response = await fetch(new URL(name, publishConfig.registry), { signal: AbortSignal.timeout(15000) });
assert.notEqual(response.status, 404, "Publish the first version locally before enabling trusted publishing");
assert.ok(response.ok, `npm registry returned HTTP ${response.status}`);
const metadata = await response.json();
assert.ok(!metadata.versions[version], `${name}@${version} is already published`);

const current = metadata["dist-tags"][channel];
if(current !== undefined) {
  assert.ok(semver.valid(current), `Invalid npm version for ${channel}: ${current}`);
  assert.ok(semver.gt(version, current), `Refusing to move ${channel} back from ${current}`);
}

appendFileSync(process.env.GITHUB_OUTPUT, `channel=${channel}\n`);
console.log(`Validated ${name}@${version} for the ${channel} tag.`);
