export default function() {
  if(loading) {
    track();

    // Not ready yet.
    return null;
  }
  if(hidden) {
    track();

    return undefined;
  }
  if(failed) {
    track();

    return;
  }
  if(closed) {
    return;
  }

  return <Panel />;
}
