import React, { memo, forwardRef, memo as wrap } from "react";
import { memo as foreignMemo } from "other";

export const Card = memo(forwardRef(function render(props: { id: string }, ref: React.ForwardedRef<HTMLDivElement>) {
  const id = props.id;

  return <div id={id} ref={ref} />;
}));

export const Title = React.memo(() => {
  function helper() {
    track();
    return 1;
  }
  const title = helper();

  return React.createElement("h1", null, title);
});

export default memo(() => {
  const title = "OK";

  return <h1>{title}</h1>;
});

const Foreign = foreignMemo(() => {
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

const WithCompare = memo(() => <div />, () => {
  track();
  return <div />;
});
