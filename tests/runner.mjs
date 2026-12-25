import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, onTestFinished } from "vitest";

const cli = fileURLToPath(new URL("bin/oxlint", import.meta.resolve("oxlint/package.json")));
const config = import.meta.resolve("oxlint-plugin-nocpiun/config");
const plugin = fileURLToPath(import.meta.resolve("oxlint-plugin-nocpiun"));

export function fixtures(group) {
  const directory = new URL(`./fixtures/${group}/`, import.meta.url);

  // Keep line endings deterministic across Git checkouts, including the CRLF test.
  return (file, eol = "\n") => readFileSync(new URL(file, directory), "utf8").replace(/\r?\n/g, eol);
}

export function project(files, options, standalone = false) {
  const cwd = mkdtempSync(join(tmpdir(), "nocpiun-test-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));

  if(standalone) {
    writeFileSync(join(cwd, ".oxlintrc.json"), JSON.stringify({
      categories: { correctness: "off" },
      jsPlugins: [plugin],
      rules: options
    }));
  } else {
    writeFileSync(join(cwd, "oxlint.config.mts"), `import nocpiun from "${config}";\nexport default nocpiun(${JSON.stringify(options, null, 2)});\n`);
  }

  for(const [file, code] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), code);
  }

  return {
    read: (file) => readFileSync(join(cwd, file), "utf8"),
    lint(...flags) {
      const { status, stderr, stdout, error } = spawnSync(
        process.execPath,
        [cli, "--format", "json", ...flags, "."],
        { cwd, encoding: "utf8" }
      );
      if(error) throw error;
      expect([0, 1], stderr || stdout).toContain(status);
      expect(stderr).toBe("");

      const { diagnostics } = JSON.parse(stdout);
      for(const entry of diagnostics) {
        expect(entry.code, entry.message).toBeTruthy();
      }

      return diagnostics.map((entry) => ({
        rule: entry.code,
        file: entry.filename.replaceAll("\\", "/"),
        line: entry.labels[0].span.line,
        severity: entry.severity
      }));
    }
  };
}
