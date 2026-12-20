import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { fixtures, project } from "./runner.mjs";

const sample = fixtures("tailwind");
const entrypoint = fileURLToPath(new URL("./fixtures/tailwind/styles.css", import.meta.url));
const tailwindTestOrder = ["bg-*", "px-*", "text-*", "underline"];
const tailwindTestVariantOrder = [
  "parent", "sibling", "base", "structural", "dark", "state", "attribute", "responsive"
];

function tailwindProject(file, options = {}) {
  return project({ "view.tsx": sample(file) }, {
    react: true,
    stylistic: false,
    tailwind: true,
    tailwindEntrypoint: entrypoint,
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: tailwindTestOrder,
        variantOrder: tailwindTestVariantOrder,
        arbitraryVariantClassPosition: "end",
        unknownClassPosition: "end"
      }]
    },
    ...options
  });
}

test("orders configured Tailwind classes and moves unknown classes to the end", () => {
  const fixture = tailwindProject("view.tsx");

  expect(fixture.lint().map((issue) => issue.rule)).toEqual(["nocpiun(tailwind-class-order)"]);
  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("view.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("moves unknown classes to the start when configured", () => {
  const fixture = tailwindProject("unknown-start.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["flex", "h-*", "w-*", "bg-*", "text-*"],
        variantOrder: tailwindTestVariantOrder,
        unknownClassPosition: "start"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("unknown-start.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("preserves unknown classes and ignores unlisted Tailwind classes", () => {
  const fixture = tailwindProject("unknown-preserve.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["flex", "h-*", "w-*", "bg-*", "text-*"],
        variantOrder: tailwindTestVariantOrder,
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("unknown-preserve.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("does not classify unknown classes without a Tailwind entrypoint", () => {
  const fixture = project({ "view.tsx": sample("no-entrypoint.tsx") }, {
    react: true,
    stylistic: false,
    tailwind: true,
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["flex", "h-*", "w-*", "bg-*", "text-*"],
        variantOrder: tailwindTestVariantOrder,
        unknownClassPosition: "start"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("no-entrypoint.fixed.tsx"));
});

test("places state variants after their base utility and arbitrary variants at the end", () => {
  const fixture = tailwindProject("variants.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["flex", "flex-col", "w-*", "bg-*", "text-*"],
        variantOrder: tailwindTestVariantOrder,
        arbitraryVariantClassPosition: "end",
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("variants.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("moves arbitrary variants to the start when configured", () => {
  const fixture = tailwindProject("variants-start.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["bg-*", "text-*", "w-*"],
        variantOrder: tailwindTestVariantOrder,
        arbitraryVariantClassPosition: "start",
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("variants-start.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("preserves arbitrary variants when configured", () => {
  const fixture = tailwindProject("variants-preserve.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["bg-*", "text-*", "w-*"],
        variantOrder: tailwindTestVariantOrder,
        arbitraryVariantClassPosition: "preserve",
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("variants-preserve.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("sorts nested variants after their common prefix", () => {
  const fixture = tailwindProject("variant-order.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["bg-*", "w-*"],
        variantOrder: tailwindTestVariantOrder,
        arbitraryVariantClassPosition: "end",
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("variant-order.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});

test("allows the variant category order to be customized", () => {
  const fixture = tailwindProject("variant-order.tsx", {
    rules: {
      "nocpiun/tailwind-class-order": ["error", {
        order: ["bg-*", "w-*"],
        variantOrder: [
          "responsive", "attribute", "state", "dark",
          "structural", "base", "sibling", "parent"
        ],
        arbitraryVariantClassPosition: "end",
        unknownClassPosition: "preserve"
      }]
    }
  });

  fixture.lint("--fix");
  expect(fixture.read("view.tsx")).toBe(sample("variant-order-custom.fixed.tsx"));
  expect(fixture.lint()).toEqual([]);
});
