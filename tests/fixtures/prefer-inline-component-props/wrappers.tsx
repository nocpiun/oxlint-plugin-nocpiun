import { type ForwardedRef, forwardRef, memo } from "react";

type CardProps = { id: string };
export const Card = memo(forwardRef(function renderCard({ id }: CardProps, ref: ForwardedRef<HTMLDivElement>) {
  return <div id={id} ref={ref} />;
}));

type LabelProps = { title: string };
export const Label = ({ title }: LabelProps) => <span>{title}</span>;

type MoreProps = { enabled: boolean };
export default memo(({ enabled }: MoreProps) => enabled ? <div /> : null);
