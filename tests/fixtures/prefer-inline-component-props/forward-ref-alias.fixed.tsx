import { type ForwardedRef, forwardRef as withRef } from "react";

export const Card = withRef(({ title }: { title: string }, ref: ForwardedRef<HTMLHeadingElement>) => (
  <h2 ref={ref}>{title}</h2>
));
