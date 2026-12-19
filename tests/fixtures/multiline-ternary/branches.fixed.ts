export function getItems(loading: boolean) {
  const state = (
    loading
    ? {
      status: "loading"
    }
    : [
      "ready"
    ]
  );
  return state;
}

export function text(isA: boolean, isB: boolean) {
  return (
    isA
    ? isB
      ? "inner"
      : "double"
    : "outer"
  );
}

export const result = (
  available
  ? "ready"
  : "loading"
);

export type Size<T> = T extends number
  ? "numeric"
  : "string";
export type Config<T> = T extends {
  item: string
} ? "a" : "b";
