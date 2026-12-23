import { memo as cache, forwardRef } from "react";

type CardProps = { id: string };
export const Card = cache(forwardRef(function renderCard({ id }: CardProps, ref) {
  return <div id={id} ref={ref} />;
}));

type LabelProps = { title: string };
export const Label = (({ title }: LabelProps) => <span>{title}</span>) satisfies React.FC;

type MoreProps = { enabled: boolean };
export default cache(({ enabled }: MoreProps) => enabled ? <div /> : null);
