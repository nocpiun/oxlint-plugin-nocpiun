const Panel = (() => {
  if(loading) {
    track();

    // Keep this next to the spinner.
    return <Spinner />;
  }

  for(const item of items) {
    if(!item.visible) continue;

    return <Item value={item}/>;
  }

  switch(status) {
    case "empty":
      return <Empty />;
    case "done":
      track();

      return <Done />;
    default: {
      track();

      return <Unknown />;
    }
  }
}) satisfies React.FC;

function Card() {
  try {
    load();

    // prettier-ignore
    return <Main />;
  } catch(error) {
    log(error);

    return <ErrorView />;
  }
}
