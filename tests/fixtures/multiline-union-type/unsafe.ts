export type Commented =
  "ready"
  // Keep the pending state separate.
  | "pending";

export type MultilineMember =
  {
    value: string
  }
  | "pending";

export type MultilineParenthesizedMember =
  (
    () => void
  )
  | "pending";
