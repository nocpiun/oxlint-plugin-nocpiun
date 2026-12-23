import * as R from "react";
import { memo as wrap, forwardRef as forward } from "react";
import { memo } from "other";

export const Card = wrap(forward(function render(props, ref) {
  const id = props.id;

  return <div id={id} ref={ref} />;
}));

export const Title = R.memo((() => {
  function helper() { return 1; }
  const title = helper();

  return R.createElement("h1", null, title);
}) satisfies R.FC);

export default wrap(() => {
  const title = "OK";

  return <h1>{title}</h1>;
});

const Foreign = memo(() => {
  track();
  return <div />;
});

const Private = wrap(decorate(() => {
  track();
  return <div />;
}));

const lower = wrap(function Upper() {
  track();
  return <div />;
});

function factory(wrap, R) {
  const Inner = wrap(() => {
    track();
    return <div />;
  });
  const Outer = R.memo(() => {
    track();
    return <div />;
  });
  const Fake = () => {
    track();
    return R.createElement("div");
  };
}

const WithCompare = wrap(() => <div />, () => {
  track();
  return <div />;
});
