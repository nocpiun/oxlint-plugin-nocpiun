import { forwardRef, memo } from "react";
import type { Imported } from "./types";
export interface PublicProps { title: string }
type PublicAlias = { title: string };
export type { PublicAlias };
interface Shared { n: number }
interface Extended extends Shared { value: string }
type Composed = PropsWithChildren & { x: number };
type Generic<T> = { item: T };
type WithRef = { ref: Ref<HTMLDivElement> };
type Recursive = { next?: Recursive };
type Simple = { id: string };
type Plain = { id: string };
const theme = "light";
type ThemeProps = { theme: typeof theme };
function Theme({ theme }: ThemeProps) { return <div>{theme}</div>; }

function A(p: Imported) { return <div />; }
function B(p: PublicProps) { return <div />; }
function C(p: PublicAlias) { return <div />; }
function D(p: Shared) { return <div />; }
function E(p: Shared) { return <div />; }
function F(p: Extended) { return <div />; }
function G(p: Composed) { return <div />; }
function H(p: Generic<number>) { return <div />; }
function I(p: WithRef) { return <div />; }
function J(p: Recursive) { return <div />; }
function nonComponent(p: Simple) { return <div />; }
function Make(p: Plain) { return () => <div />; }
function Inline({ id }: { id: string }) { return <p>{id}</p>; }

type RefType = { current: string };
const WithRefParam = forwardRef((props, ref: RefType) => <div />);

type SecondProps = { value: string };
const WithExtra = memo((props: SecondProps, second) => <span />);

type CallbackProps = { value: string };
const WithCompare = memo(() => <span />, (props: CallbackProps) => <span />);

type UtilityProps = { active: boolean };
function Label({ active }: UtilityProps) {
  return (active && <i />) ? "yes" : "no";
}
