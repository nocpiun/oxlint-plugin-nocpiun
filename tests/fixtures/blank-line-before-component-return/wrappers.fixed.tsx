import React from "react";

const Card: React.FC = () => {
  const ready = isReady(); // Keep this on the same line.

  /* Show the card
     when ready. */
  return ready && <h2 />;
};

const Panel = React.memo(React.forwardRef<HTMLHeadingElement>((props, ref) => {
  const title = getTitle();

  return <h2 ref={ref}>{title}</h2>;
}));

const Wrapped = decorate((() => {
  const text = getTitle();
  return <span>{text}</span>;
}) as React.FC);

export default function Page() {
  const ready = isReady();

  // Keep this comment with the return.
  return ready ? <Card /> : <Panel />;
}
