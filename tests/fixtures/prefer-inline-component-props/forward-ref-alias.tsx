import { type ForwardedRef, forwardRef as withRef } from "react";

type CardProps = { title: string };
export const Card = withRef(({ title }: CardProps, ref: ForwardedRef<HTMLHeadingElement>) => (
  <h2 ref={ref}>{title}</h2>
));
