export type Size<T> = T extends number
      ? "numeric" :
        "string";

export type State<T> = T extends true ?
  "ready"
    : "idle";

export type Config<T> = T extends {
  item: string
} ? "a" : "b";
