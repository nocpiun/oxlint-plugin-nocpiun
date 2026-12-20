import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { runAsWorker } from "synckit";

interface TailwindModule {
  __unstable__loadDesignSystem(css: string, options: {
    base: string
    loadModule: (id: string, base: string) => Promise<{
      path: string
      base: string
      module: unknown
    }>
    loadStylesheet: (id: string, base: string) => Promise<{
      base: string
      content: string
    }>
  }): Promise<{
    candidatesToCss(classes: string[]): (string | null)[]
  }>
}

const systems = new Map<string, Promise<Awaited<ReturnType<TailwindModule["__unstable__loadDesignSystem"]>>>>();

runAsWorker(async (entrypoint: string, classes: string[]) => {
  const design = await loadDesignSystem(entrypoint);
  return design.candidatesToCss(classes).map((css) => css === null);
});

async function loadDesignSystem(entrypoint: string) {
  const cached = systems.get(entrypoint);
  if(cached) return cached;

  const promise = createDesignSystem(entrypoint);
  systems.set(entrypoint, promise);
  return promise;
}

async function createDesignSystem(entrypoint: string) {
  const base = dirname(entrypoint);
  const require = createRequire(pathToFileURL(entrypoint));
  const tailwindPath = require.resolve("tailwindcss");
  const tailwind = require(tailwindPath) as TailwindModule;
  const css = await readFile(entrypoint, "utf8");

  return tailwind.__unstable__loadDesignSystem(css, {
    base,
    loadModule: async (id, moduleBase) => {
      const path = resolveModule(id, moduleBase, require);
      const loaded = await import(pathToFileURL(path).href);
      return { path, base: dirname(path), module: loaded.default ?? loaded };
    },
    loadStylesheet: async (id, stylesheetBase) => {
      const path = resolveStylesheet(id, stylesheetBase, require);
      return { base: dirname(path), content: await readFile(path, "utf8") };
    }
  });
}

function resolveModule(id: string, base: string, require: NodeRequire) {
  if(id.startsWith(".") || id.startsWith("/")) return resolve(base, id);
  return require.resolve(id, { paths: [base] });
}

function resolveStylesheet(id: string, base: string, require: NodeRequire) {
  if(id.startsWith(".") || id.startsWith("/")) {
    const path = resolve(base, id);
    return extname(path) ? path : `${path}.css`;
  }

  try {
    return require.resolve(`${id}/index.css`, { paths: [base] });
  } catch {
    return require.resolve(id, { paths: [base] });
  }
}
