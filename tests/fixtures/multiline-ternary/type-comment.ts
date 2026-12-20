export type Label<T> = T extends string
  ? // Preserve the input type.
        T
  : number;
