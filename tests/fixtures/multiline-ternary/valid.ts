export const status = ready ? "ready" : "idle";
export const label = (
  pending
  ? "loading"
  : ready
  ? "ready"
  : "idle"
);
