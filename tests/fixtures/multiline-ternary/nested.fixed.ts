export function label(enabled: boolean, ready: boolean) {
  return enabled /* feature flag */
    ? (
      ready
      ? (
        // Keep the line break in this text.
        `first
second`
      )
      : "waiting"
    )
    : "off";
}
