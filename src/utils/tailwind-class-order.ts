import { isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createSyncFn } from "synckit";

type ClassUnknownWorker = (entrypoint: string, classes: string[]) => boolean[];

const classify = createSyncFn<ClassUnknownWorker>(
  fileURLToPath(new URL("./tailwind-class-order.worker.js", import.meta.url))
);

export function getUnknownTailwindClasses(
  entrypoint: string | undefined,
  cwd: string,
  classes: string[]
) {
  if(!entrypoint || !classes.length) return new Set<string>();

  const path = isAbsolute(entrypoint) ? entrypoint : resolve(cwd, entrypoint);
  try {
    const unknown = classify(path, classes);
    return new Set(classes.filter((_, index) => unknown[index]));
  } catch {
    return new Set<string>();
  }
}
