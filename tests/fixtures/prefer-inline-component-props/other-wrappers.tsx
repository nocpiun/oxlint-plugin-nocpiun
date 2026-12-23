import { forwardRef as withRef, memo as cache } from "react";
import { forwardRef as otherRef } from "other";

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
