import React, { memo } from "react";

const Label = () => {
  const text = "Ready";

  return <>{text}</>;
};

const Status = function() {
  const ready = isReady();

  return ready && <Label />;
};

const Heading = (() => {
  const title = getTitle();

  // Keep this with the heading.
  return <h2>{title}</h2>;
}) satisfies React.FC;

const Message = (function() {
  const ready = isReady();

  return ready ? <Heading /> : renderToString(<span />);
}) as React.FC;

export const Panel = memo(() => {
  const visible = isVisible();

  return visible ? <Status /> : null;
});

export const Field = React.forwardRef(function Field() {
  const name = "title";

  /* Keep this with the input. */
  return <input name={name}/>;
});

export default function Card() {
  const title = getTitle(); // Keep this with the declaration.

  // Render the selected card.
  /* Preserve the entire comment group. */
  return (
    <section>
      <h2>{title}</h2>
      <Message />
      <Panel />
    </section>
  );
}
