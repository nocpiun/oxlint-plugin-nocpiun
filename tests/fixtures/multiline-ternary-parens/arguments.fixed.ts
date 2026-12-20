setValue(
  (
    /* cache */ ready
    ? first
    : last
  ),
  key
);

setValue(
  key, // Keep the key's comment here.
  (
    /* source */ /* cache */ ready
    ? first
    : last
  )
);

setValue(
  key,
  (
    // Use the cached value.
    ready
    ? first
    : last
  ),
  options
);

setValue(
  (
    /* key */ enabled
    ? firstKey
    : secondKey
  ),
  (
    /* value */ ready
    ? first
    : last
  )
);

export const items = [
  first,
  (
    /* cache */ ready
    ? second
    : third
  )
];

export function result() {
  return (
    /* cache */ ready
    ? first
    : last
  );
}

setValue(
  /* cache */ ready
  ? first
  : last
);
