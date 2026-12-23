const Panel: React.FC = () => {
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
};

function Card() {
  if(loading) return <Spinner />;
  try {
    load();

    // prettier-ignore
    return <Main />;
  } catch(error) {
    log(error);

    return <ErrorView />;
  }
}
