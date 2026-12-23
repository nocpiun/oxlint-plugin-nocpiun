import { type ForwardedRef, forwardRef, memo } from "react";

export const Card = memo(forwardRef(function renderCard({ id }: { id: string }, ref: ForwardedRef<HTMLDivElement>) {
  return <div id={id} ref={ref} />;
}));

export const Label = ({ title }: { title: string }) => <span>{title}</span>;

export default memo(({ enabled }: { enabled: boolean }) => enabled ? <div /> : null);
