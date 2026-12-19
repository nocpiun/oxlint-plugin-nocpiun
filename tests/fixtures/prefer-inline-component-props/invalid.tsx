interface CardProps {
  title: string
}

export function Card({ title }: CardProps) {
  return <b>{title}</b>;
}

type TagProps = { label: string };
export const Tag = (props: TagProps) => props.label ? <span /> : null;

type ItemProps = { enabled: boolean };
const Item = function({ enabled }: ItemProps) { return enabled && <></>; };
