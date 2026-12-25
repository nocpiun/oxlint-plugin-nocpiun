import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const tarball = resolve(process.argv[2] ?? `${pkg.name}-${pkg.version}.tgz`);
const cwd = mkdtempSync(join(tmpdir(), "nocpiun-package-"));
const options = { cwd, stdio: "inherit" };

try {
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, type: "module" }));
  execFileSync(process.execPath, [
    process.env.npm_execpath, "install", "--ignore-scripts", "--no-audit", "--no-fund",
    tarball, `oxlint@${pkg.devDependencies.oxlint}`
  ], options);

  const installed = join(cwd, "node_modules", pkg.name);
  const manifest = JSON.parse(readFileSync(join(installed, "package.json"), "utf8"));
  assert.equal(manifest.version, pkg.version);
  assert.deepEqual(manifest.exports, pkg.exports);
  for(const entry of Object.values(pkg.exports)) {
    for(const file of [entry.default, entry.types]) {
      assert.ok(existsSync(join(installed, file)), file);
    }
  }

  writeFileSync(join(cwd, "oxlint.config.mts"), `import plugin from "oxlint-plugin-nocpiun";
import nocpiun from "oxlint-plugin-nocpiun/config";

if(!plugin.rules["jsx-self-closing-spacing"]) throw new Error("Missing plugin rule");
export default nocpiun({ react: true });
`);

  const sample = (name) => readFileSync(`tests/fixtures/config/${name}.tsx`, "utf8").replace(/\r\n/g, "\n");
  const file = join(cwd, "example.tsx");
  writeFileSync(file, sample("layout"));
  const cli = join(cwd, "node_modules/oxlint/bin/oxlint");
  // Overlapping fixes can leave a stale diagnostic until the second pass.
  const fix = spawnSync(process.execPath, [cli, "--format", "json", "--fix", "example.tsx"], { cwd, encoding: "utf8" });
  if(fix.error) throw fix.error;
  assert.ok([0, 1].includes(fix.status), fix.stderr || fix.stdout);
  assert.equal(readFileSync(file, "utf8"), sample("layout.fixed"));
  execFileSync(process.execPath, [cli, "--deny-warnings", "example.tsx"], options);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
