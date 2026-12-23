export function Empty() {
  return <div />;
}

export function List() {
  const labels = [1, 2].map((id) => {
    const label = String(id);
    return <span key={id}>{label}</span>;
  });

  // The blank line already precedes the comment.
  return <div>{labels}</div>;
}

export function renderLabel() {
  const text = "Label";
  return <span>{text}</span>;
}

export function RenderHtml() {
  const title = "Title";
  return renderToString(<h2>{title}</h2>);
}

export function RenderFallback() {
  const ready = isReady();
  return renderToString(ready ? <h2 /> : null) || "";
}

export function RenderOptions() {
  const ready = isReady();

  return ready ? { icon: ready && <span /> } : null;
}

export function RenderCondition() {
  const ready = isReady();
  return check(ready && <h2 />) ? "yes" : "no";
}

export function CreateRenderer() {
  const text = "Label";
  return function() {
    return <span>{text}</span>;
  };
}

export function Visibility() {
  const title = "Title";
  return check(<h2>{title}</h2>) ? "yes" : "no";
}

export function Options() {
  const name = "Home";
  return { name, icon: <span /> };
}

export function NoMarkup() {
  log();

  return null;
}

export function Nested() {
  const title = getTitle();
  if(isReady()) {
    // First statement in the block.
    return <h2>{title}</h2>;
  }

  return null;
}

export function Fallback() {
  if(isReady()) return <div />;
  const fallback = getFallback();

  return fallback;
}

export function Spread() {
  const ready = isReady();
  return [...(ready ? [<div key="item"/>] : [])];
}

export function EmptyChoice() {
  track();

  return ready ? null : undefined;
}

export function Several() {
  track();
  return [<div key="item"/>];
}
