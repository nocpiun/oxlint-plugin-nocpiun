import { forwardRef as withRef, memo as cache } from "react";
import { forwardRef as otherRef } from "other";
import forwardRef from "./helper";

type RowProps = { label: string };
export const Row = forwardRef(({ label }: RowProps, index: number) => (
  <span>{index}. {label}</span>
));

type Wrapper = typeof withRef;
type LocalProps = { label: string };
export function makeCard(withRef: Wrapper) {
  return withRef(({ label }: LocalProps, ref) => <span>{label}</span>);
}

type OtherProps = { label: string };
export const Other = otherRef(({ label }: OtherProps, ref) => <span>{label}</span>);

type MemoProps = { label: string };
export const Memo = cache(({ label }: MemoProps, extra) => <span>{label}</span>);

export { withRef };
