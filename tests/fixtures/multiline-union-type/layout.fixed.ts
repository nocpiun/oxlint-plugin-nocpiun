export type InlineParens = (
  "ready"
  | "pending"
);

export type LeadingPipe = (
  "ready"
  | "pending"
);

export type GroupedMembers = (
  "ready"
  | "pending"
  | "failed"
);

export type Misaligned = (
  "ready"
  | "pending"
);

export type ParenWithParenthesizedMembers = (
  (() => void)
  | (new () => Date)
  | "none"
);
