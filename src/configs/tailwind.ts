import type { DummyRuleMap } from "oxlint";

export type TailwindVariantCategory = (
  "parent"
  | "sibling"
  | "base"
  | "structural"
  | "dark"
  | "state"
  | "attribute"
  | "responsive"
);

export const defaultTailwindVariantOrder: TailwindVariantCategory[] = [
  "parent",
  "sibling",
  "base",
  "structural",
  "dark",
  "state",
  "attribute",
  "responsive"
];

export const defaultTailwindOrder = [
  "pointer-events-*",
  "flex-1",

  "absolute",
  "relative",
  "fixed",
  "sticky",

  "top-*",
  "bottom-*",
  "left-*",
  "right-*",

  "size-*",

  "w-*",
  "min-w-*",
  "max-w-*",
  "h-*",
  "min-h-*",
  "max-h-*",

  "m-*",
  "mx-*",
  "my-*",
  "mt-*",
  "mb-*",
  "ml-*",
  "mr-*",

  "p-*",
  "px-*",
  "py-*",
  "pt-*",
  "pb-*",
  "pl-*",
  "pr-*",

  "border-*",
  "rounded-*",
  "outline-*",
  "ring-*",

  "block",
  "inline-block",
  "flex",
  "inline-flex",
  "grid",
  "hidden",

  "flex-row",
  "flex-row-reverse",
  "flex-col",
  "flex-col-reverse",

  "flex-wrap",
  "flex-wrap-reverse",
  "flex-nowrap",

  "grid-cols-*",
  "grid-rows-*",

  "justify-*",
  "items-*",

  "gap-*",
  "space-*",

  "overflow-*",

  "bg-*",
  "text-*",
  "font-*",
  "italic",
  "underline",

  "leading-*",
  "align-*",
  "whitespace-*",
  "break-*",
  "truncate",

  "shadow-*",
  "opacity-*",

  "translate-*",
  "rotate-*",
  "scale-*",

  "transition-*",
  "duration-*",
  "ease-*",
  "delay-*",
  "animate-*",
  
  "z-*",
  "cursor-*"
];

export const tailwindRules: DummyRuleMap = {
  "nocpiun/tailwind-class-order": [
    "error",
    {
      order: defaultTailwindOrder,
      variantOrder: defaultTailwindVariantOrder,
      arbitraryVariantClassPosition: "end",
      unknownClassPosition: "end"
    }
  ]
};
