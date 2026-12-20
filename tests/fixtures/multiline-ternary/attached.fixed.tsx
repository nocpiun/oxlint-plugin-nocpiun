export function Label({ ready }: { ready: boolean }) {
  return (
    <span title={ready ? "Ready" : "Loading"}>
      {
        ready
        ? "Yes"
        : "No"
      }
    </span>
  );
}
