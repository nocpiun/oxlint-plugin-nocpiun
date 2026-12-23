import React from "react";

const Card = ((() => {
  const ready = isReady(); // Keep this on the same line.

  /* Show the card
     when ready. */
  return (ready && <h2 />) as React.ReactNode;
}) satisfies React.FC) as React.FC;

const Panel = React.memo((() => {
  const title = getTitle();

  return <h2>{title}</h2>;
}) satisfies React.FC);

const Wrapped = decorate((() => {
  const text = getTitle();
  return <span>{text}</span>;
}) as React.FC);

export default (function Page() {
  const ready = isReady();

  // Keep this comment with the return.
  return ready ? <Card /> : <Panel />;
}) satisfies React.FC;
