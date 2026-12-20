export const status = ready ? "ready" : "idle";
export const label = (
  pending
  ? "loading"
  : ready
  ? "ready"
  : "idle"
);

export const value = (
  ready
  ? (first)
    + call(
      item
    )
  : [fallback]
    .concat(items)[
      index
    ]
);

export type Result<T> = T extends null ? never : T extends string
  ? string
  : number;

export type Flag<T> = T extends string ? T extends "yes"
  ? true
  : false : never;
