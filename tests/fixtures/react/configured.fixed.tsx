import { memo as cache } from "react";

export const Card = cache(({ title }: { title: string }) => {
  const text = title.trim();

  return <div>{text}</div>;
});
