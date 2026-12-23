import { memo } from "react";

export const Card = (() => <div />) as React.FC;
export const Banner = (function() { return <span />; }) satisfies React.FC;
export default (function Page() { return <main />; }) satisfies React.FC;

export const Wrapped = memo((() => <div />) satisfies React.FC);
export const Generic = wrap(() => <div />) as React.FC;
export const Unknown = (() => getView()) as React.FC;
export const NullOnly = (() => null) as React.FC;

const badge = () => <span />;
export { badge as Badge };
export const Typed: React.FC = () => <div />;

namespace Nested {
  export const View = () => <div />;
}
