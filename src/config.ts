import type { DummyRuleMap, ExternalPluginsConfig, OxlintConfig, OxlintOverride } from "oxlint";
import { fileURLToPath } from "node:url";
import { defineConfig } from "oxlint";
import { baseRules, nodeRules } from "./configs/base.js";
import { nextjsRules } from "./configs/nextjs.js";
import { accessibilityRules, jsxStyleRules, reactRules } from "./configs/react.js";
import { stylisticRules, typeStyleRules } from "./configs/stylistic.js";
import { tailwindRules } from "./configs/tailwind.js";
import { typescriptRules } from "./configs/typescript.js";

export interface Options extends Pick<OxlintConfig,
  "rules" | "overrides" | "ignorePatterns" | "env" | "settings" | "plugins" | "jsPlugins"
> {
  typescript?: boolean
  react?: boolean
  nextjs?: boolean
  node?: boolean
  stylistic?: boolean
  a11y?: boolean
  tailwind?: boolean
  /** Point Tailwind v4 class analysis to its CSS entrypoint. */
  tailwindEntrypoint?: string
}

// Resolve from this package even when the consumer uses isolated dependencies.
function plugin(name: string, specifier: string) {
  return { name, specifier: fileURLToPath(import.meta.resolve(specifier)) };
}

export default function nocpiun(options: Options = {}): OxlintConfig {
  const {
    typescript = true,
    stylistic = true,
    nextjs = false,
    node = false,
    tailwind = false,
    tailwindEntrypoint
  } = options;
  const react = nextjs || !!options.react;
  const a11y = react && (options.a11y ?? true);

  const plugins: NonNullable<OxlintConfig["plugins"]> = ["eslint", "import", "unicorn"];
  const jsPlugins: ExternalPluginsConfig = [
    plugin("nocpiun", "./index.js"),
    plugin("import-js", "eslint-plugin-import"),
    plugin("legibility", "oxlint-plugin-legibility")
  ];
  const ignorePatterns = ["**/node_modules/**", "**/dist/**", "**/build/**"];
  const overrides: OxlintOverride[] = [];
  const rules = {
    ...baseRules,
    ...(node && nodeRules),
    ...(tailwind && tailwindRules),
    ...options.rules
  };

  if(stylistic) {
    jsPlugins.push(
      plugin("@stylistic", "@stylistic/eslint-plugin"),
      plugin("antfu", "eslint-plugin-antfu")
    );
  }

  if(typescript) {
    plugins.push("typescript");
    const scoped: DummyRuleMap = {
      ...typescriptRules,
      ...(stylistic && typeStyleRules),
      ...(react && { "nocpiun/prefer-inline-component-props": "warn" })
    };

    // A preset override would otherwise take precedence over the project's rules.
    for(const name of Object.keys(scoped)) {
      if(Object.hasOwn(rules, name)) delete scoped[name];
    }
    overrides.push({ files: ["**/*.{ts,tsx,mts,cts}"], rules: scoped });
  }

  if(react) {
    plugins.push("react");
    jsPlugins.push(
      plugin("react-js", "eslint-plugin-react"),
      plugin("react-effects", "eslint-plugin-react-you-might-not-need-an-effect")
    );
    ignorePatterns.push("**/components/ui/**");
    if(a11y) plugins.push("jsx-a11y");
  }

  if(nextjs) {
    plugins.push("nextjs");
    ignorePatterns.push("**/.next/**", "**/.vinext/**");
  }

  const projectRules = [options.rules, ...(options.overrides ?? []).map((override) => override.rules)];
  if(
    stylistic
    || projectRules.some((set) => Object.keys(set ?? {}).some((name) => name.startsWith("eslint-js/")))
  ) {
    jsPlugins.push(plugin("eslint-js", "oxlint-plugin-eslint"));
  }

  const settings = { ...options.settings };
  if(tailwind && tailwindEntrypoint) {
    const configured = options.settings?.nocpiun;
    const inherited = configured && typeof configured === "object" ? configured : {};
    settings.nocpiun = { ...inherited, tailwindEntrypoint };
  }

  return defineConfig({
    categories: { correctness: "off" },
    env: { browser: react, node: node || nextjs, ...options.env },
    settings,
    ignorePatterns: [...ignorePatterns, ...(options.ignorePatterns ?? [])],
    plugins: [...new Set([...plugins, ...(options.plugins ?? [])])],
    jsPlugins: [...jsPlugins, ...(options.jsPlugins ?? [])],
    rules: {
      ...(stylistic && stylisticRules),
      ...(react && reactRules),
      ...(react && stylistic && jsxStyleRules),
      ...(a11y && accessibilityRules),
      ...(nextjs && nextjsRules),
      ...rules
    },
    overrides: [...overrides, ...(options.overrides ?? [])]
  });
}
