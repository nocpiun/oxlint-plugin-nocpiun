export type Status = (
  "ready"
  | "pending"
);

export type Mixed = (
  "a"
  | "b"
  & "c"
);

export type Config = {
  status: (
    "ready"
    | "pending"
  );
};

export type PromiseStatus = Promise<(
  "ready"
  | "pending"
)>;

export type Intersection = (
  "a"
  & "b"
);
