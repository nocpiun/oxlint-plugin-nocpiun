import React from "react";

type LinkProps = { id: string };
export const HTMLLink2 = (p: LinkProps) => {
  if(!p.id) return;
  const title = p.id;
  return <a>{title}</a>;
};

type TagProps = { id: string };
export const Tag = async (p: TagProps) => {
  const title = p.id;
  return title ? React.createElement("span", null, title) : undefined;
};

type IconProps = { id: string };
export const Icon = function renderIcon(p: IconProps) {
  const title = p.id;
  return title && <><i>{title}</i></>;
};

type BadgeProps = { id: string };
export const Badge = (p: BadgeProps) => {
  track(p.id);
  return null;
};

type RowProps = { id: string };
export const Row = (p: RowProps) => {
  const id = p.id;
  return (id ? <div /> : null) ?? <span />;
};

type MixedProps = { id: string };
export const Mixed = (p: MixedProps) => {
  if(p.id) return <div />;
  return "empty";
};

type NoticeProps = { title: string };
export const Notice = (p: NoticeProps) => {
  if(!p.title) return void console.warn("Missing title");
  return <span>{p.title}</span>;
};

type GuardProps = { ready: boolean };
export const Guard = (p: GuardProps) => {
  const ready = p.ready;
  return (ready ? null : undefined) && <div />;
};
