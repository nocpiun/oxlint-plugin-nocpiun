export const status = ready ? "yes" : "no";
export const label = (
  /* Prefer cached data. */ cached
  ? value
  : fallback
);

export type Result<T> = T extends string
  ? string
  : number;

setValue(
  ready
  ? "yes"
  : "no",
);

export const view = (
  <div title={
    ready
    ? "yes"
    : "no"
  }>
    {
      ready
      ? <span>Yes</span>
      : <span>No</span>
    }
  </div>
);
