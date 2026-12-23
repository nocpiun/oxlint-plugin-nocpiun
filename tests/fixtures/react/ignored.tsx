import { createElement } from "other";

type VoidProps = { id: string };
export const Missing = (p: VoidProps) => {
  track(p.id);
  return undefined;
};

type UnknownProps = { id: string };
export const Unknown = ((p: UnknownProps) => {
  track();
  return p.id ? <div /> : fallback();
}) as React.FC;

type LabelProps = { title: string };
export const Label = (({ title }: LabelProps) => {
  track();
  return <span>{title}</span>;
}) satisfies React.FC<{ title: string }>;

type AsyncProps = { id: string };
export const Stream = async function*(p: AsyncProps) {
  yield p.id;
  return <div />;
};

export const List = () => {
  track();
  return [<div />];
};

export const Foreign = () => {
  track();
  return createElement("div");
};

export const Fake = () => {
  track();
  return (ready && <i />) ? "ok" : "no";
};

export const helper = function Card() {
  track();
  return <div />;
};

export const Bare = () => {
  track();
  return;
};

export const OnlyThrow = () => {
  throw new Error();
};

export const ThroughCatch = () => {
  try {
    track();
    return <span />;
  } catch {
    return 0;
  }
};
