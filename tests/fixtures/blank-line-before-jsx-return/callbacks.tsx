import { memo as memoize } from "react";

export default decorate(memoize(function Card() {
  if(loading) {
    track();
    return <Spinner />;
  }
  track();
  return <Content />;
}));

const Wrapped = wrap(options, () => {
  track();
  return <Content />;
});

function List() {
  function renderItem() {
    track();
    return <Item />;
  }

  const rows = items.map(() => {
    if(ready) {
      track();
      return <Item />;
    }
    return renderItem();
  });

  return <div>{rows}</div>;
}

class Legacy {
  render() {
    track();
    return <Content />;
  }
}
