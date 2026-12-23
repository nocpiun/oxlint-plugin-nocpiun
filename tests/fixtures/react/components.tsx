import React, { createElement as create } from "react";

type LinkProps = { id: string };
export const HTMLLink2 = (p: LinkProps) => {
  if(!p.id) return;
  const title = p.id;
  return <a>{title}</a>;
};

type TagProps = { id: string };
export const Tag = (async (p: TagProps) => {
  const title = p.id;
  return title ? create("span", null, title) : undefined;
}) satisfies React.FC;

type IconProps = { id: string };
export const Icon = function renderIcon(p: IconProps) {
  const title = p.id;
  return title && <><i>{title}</i></>;
};

type BadgeProps = { id: string };
export const Badge = ((p: BadgeProps) => {
  const id = p.id;
  return id ? React.cloneElement(icon) : null;
}) as React.FC;

type RowProps = { id: string };
export const Row = (p: RowProps) => {
  const id = p.id;
  return (id ? <div /> : null) ?? <span />;
};
