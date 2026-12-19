export const status = ready ? "ready" : "idle";
export const label = (
  pending
  ? "loading"
  : ready
  ? "ready"
  : "idle"
);

export const value = ready
  ? (first)
    + call(
      item
    )
  : [fallback]
    .concat(items)[
      index
    ];
