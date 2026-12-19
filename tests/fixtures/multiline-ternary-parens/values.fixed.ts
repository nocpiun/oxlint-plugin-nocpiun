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

export const label = (
  pending
  ? "loading"
  : ready
  ? "ready"
  : "idle"
);

export function choose() {
  return (
    isA
    ? isB
      ? "both"
      : "first"
    : "other"
  );
}

export const getName = () => (
  (ready)
  ? first
  : (last)
);

export const options = {
  color: (
    enabled
    ? "blue"
    : "grey"
  )
};

export class Example {
  title = (
    ready
    ? "yes"
    : "no"
  );
}

export function fail() {
  throw (
    missing
    ? new Error("Missing")
    : new Error("Unknown")
  );
}
