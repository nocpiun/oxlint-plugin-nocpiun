export function Card({ title }: {
  title: string
}) {
  return <b>{title}</b>;
}

export const Tag = (props: { label: string }) => props.label ? <span /> : null;

const Item = function({ enabled }: { enabled: boolean }) { return enabled && <></>; };
