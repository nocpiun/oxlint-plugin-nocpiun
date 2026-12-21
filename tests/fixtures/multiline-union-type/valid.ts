export type Inline = "ready" | "pending";

export type Parenthesized = (
  "ready"
  | "pending"
);

export type ParenthesizedCommented = (
  "ready"
  // Keep the pending state separate.
  | "pending"
);

export type ParenthesizedMultilineMember = (
  {
    value: string
  }
  | "pending"
);

export type ParenthesizedFunctionMembers = (
  (() => void)
  | (new () => Date)
);

export type Nested = Promise<"ready" | "pending">;
export type Intersection = "ready" & { value: string };
export type SingleLeadingPipe =
  |
  "ready";
