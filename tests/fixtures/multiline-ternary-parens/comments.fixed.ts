export const label = (
  /* cache */ ready
  ? value
  : fallback
);

export const status = (
  // Keep both comments on the condition line.
  /* first */ /* second */ loading
  ? "pending"
  : "idle"
);

export const value = (
  /* cache */
  ready
  ? first
  : last
);

setValue(
  // Use cached data.
  ready
  ? first
  : last
);

export const item = (
  /* cache */
  ready
  ? first
  : last
);
