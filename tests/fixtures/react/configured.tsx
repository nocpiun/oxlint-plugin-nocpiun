import { memo as cache } from "react";

type CardProps = { title: string };
export const Card = cache(({ title }: CardProps) => {
  const text = title.trim();
  return <div>{text}</div>;
});
