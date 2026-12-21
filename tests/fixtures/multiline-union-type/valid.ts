export type Inline = "ready" | "pending";

export type Parenthesized = (
  "ready"
  | "pending"
);

export type Nested = Promise<"ready" | "pending">;
export type Intersection = "ready" & { value: string };
export type SingleLeadingPipe =
  |
  "ready";
