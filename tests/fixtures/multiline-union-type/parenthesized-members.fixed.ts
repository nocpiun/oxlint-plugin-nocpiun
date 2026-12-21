export type HandlerAfter = (
  "none"
  | (() => void)
);

export type HandlerFirst = (
  (() => void)
  | "none"
);

export type ConstructorMember = (
  "none"
  | (new () => Date)
);

export type ConditionalAfter<T> = (
  "a"
  | (T extends string ? number : boolean)
);

export type ConditionalFirst<T> = (
  (T extends string ? number : boolean)
  | "a"
);

export type GroupedUnion = (
  "a"
  | ("b" | "c")
);

export type IntersectionMember = (
  (string & { readonly brand: unique symbol })
  | "none"
);
