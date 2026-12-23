import { createElement } from "other";

type NullProps = { id: string };
export const Empty = (p: NullProps) => {
  track(p.id);
  return null;
};

type VoidProps = { id: string };
export const Missing = (p: VoidProps) => {
  track(p.id);
  return undefined;
};

type EitherProps = { id: string };
export const Neither = (p: EitherProps) => {
  track(p.id);
  return p.id ? null : undefined;
};

type MixedProps = { id: string };
export const Mixed = (p: MixedProps) => {
  if(p.id) return <div />;
  return "empty";
};

type UnknownProps = { id: string };
export const Unknown = ((p: UnknownProps) => {
  track();
  return p.id ? <div /> : fallback();
}) as React.FC;

type GeneratorProps = { id: string };
export const Pages = function*(p: GeneratorProps) {
  yield p.id;
  return <div />;
};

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

export const Local = () => {
  const el = <div />;
  return el;
};

export const Fake = () => {
  track();
  return (ready && <i />) ? "ok" : "no";
};

export const FalseResult = () => {
  track();
  return <div /> && null;
};

export const Maybe = () => {
  track();
  return fallback || <div />;
};

export const Shadow = (undefined) => {
  track();
  return ready ? <div /> : undefined;
};

export const Bad_Name = () => {
  track();
  return <div />;
};

export const Bad$Name = () => {
  track();
  return <div />;
};

export const helper = function Card() {
  track();
  return <div />;
};

export const NestedOnly = () => {
  const render = () => <div />;
  return null;
};

export const NullGuard = () => {
  track();
  return null && <i />;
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
