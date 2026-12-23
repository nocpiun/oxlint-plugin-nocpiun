function SameLine() {
  const title = "Build"; return <h2>{title}</h2>;
}

function SharedTarget() {
  // eslint-disable-next-line no-undef
  const title = "Build"; return <h2>{title}{BUILD_ID}</h2>;
}

function Embedded() {
  const title = /* eslint-disable-next-line no-undef */ "Build"; return (
    <h2>{title}{BUILD_ID}</h2>
  );
}

function Ignored() {
  const title = "Build"; // @ts-ignore
  return <h2>{title}</h2>;
}

function ExpectedError() {
  const title = "Build"; /* @ts-expect-error: supplied by the host */
  return <h2>{title}</h2>;
}

function Formatted() {
  const title = "Build"; // prettier-ignore
  return <h2>{title}</h2>;
}

function Covered() {
  const title = "Build"; /* istanbul ignore next */
  return <h2>{title}</h2>;
}

function Branch() {
  if(true) {
    const title = "Build"; /* v8 ignore next */
    return <h2>{title}</h2>;
  }
}

function Range() {
  /* v8 ignore next 2 */
  const title = "Build";
  return <h2>{title}</h2>;
}

function CountedRange() {
  /* node:coverage ignore next 2 */
  const title = "Build";
  return <h2>{title}</h2>;
}
