import { memo as cache, forwardRef } from "react";

export const Card = cache(forwardRef(function renderCard({ id }: { id: string }, ref) {
  return <div id={id} ref={ref} />;
}));

export const Label = (({ title }: { title: string }) => <span>{title}</span>) satisfies React.FC;

export default cache(({ enabled }: { enabled: boolean }) => enabled ? <div /> : null);
