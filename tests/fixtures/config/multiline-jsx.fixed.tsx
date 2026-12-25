export const scene = (
  <div className="wb-scene">
    <div className="wb-tabs">
      <span>Scene 1</span>
    </div>
  </div>
);

document.body.append(
  <header className="wb-menu">
    <strong>App</strong>
    <nav>
      {["file", "edit"].map((name) => (
        <button key={name} type="button">{name}</button>
      ))}
    </nav>
  </header>
);
document.body.append(<hr />);

export function Example() {
  return (
    <section>
      <br />
    </section>
  );
}

export const panel = (
  <div>
    <span>Panel</span>
  </div>
) as HTMLDivElement;
