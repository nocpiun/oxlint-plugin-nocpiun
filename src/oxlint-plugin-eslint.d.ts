declare module "oxlint-plugin-eslint" {
  import type { CreateRule } from "@oxlint/plugins";

  const eslint: {
    rules: {
      "no-restricted-syntax": CreateRule
    }
  };

  export default eslint;
}
