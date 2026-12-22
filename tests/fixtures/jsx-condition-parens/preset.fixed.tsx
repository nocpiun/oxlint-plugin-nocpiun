export function Badge({ ready, visible }: { ready: boolean, visible: boolean }) {
  return <section>{(ready && visible) && <span />}</section>;
}
