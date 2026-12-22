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
