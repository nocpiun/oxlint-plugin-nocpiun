export type AlreadyWrapped = (
  "ready"
  | "pending"
);

export type SingleLine = "ready" | "pending";

export type Nested = Promise<"ready" | "pending">;
