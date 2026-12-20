setValue(
    /* cache */ ready
  ? first
  : last,
    key
);

setValue(
    key,
    /* cache */ ready
      ? first
      : last,
    options
);

setValue(
    key,
    /* cache */ ready
  ? first
  : last
);

setValue(
  (
    /* cache */ ready
  ? first
  : last
  ),
  key
);

setValue(
  /* cache */ ready
    ? first
    : last,
);

export const label = (
  /* loading */ pending
    ? "loading"
    : /* cache */ ready
      ? "ready"
      : "idle"
);

export const value = (
  enabled
  ? /* cache */ ready
  ? first
  : last
  : fallback
);

export const cached = (
  ready /* cache */
    ? first
    : last
);
