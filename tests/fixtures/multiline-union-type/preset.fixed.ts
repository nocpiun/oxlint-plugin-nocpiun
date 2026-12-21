export type Status = (
  "ready"
  | "pending"
  | "failed"
);

export type LeadingPipe = (
  "ready"
  | "pending"
);

export type TrailingPipe = (
  "fetch"
  | "update"
);

export type Result<
  T,
  E
> = (
  T
  | E
);

export type Handler = (
  "none"
  | (() => void)
);

export type BadParen = (
  "a"
  | "b"
);

export function pick() {
  type Local = (
    "a"
    | "b"
  );
  return null as unknown as Local;
}
