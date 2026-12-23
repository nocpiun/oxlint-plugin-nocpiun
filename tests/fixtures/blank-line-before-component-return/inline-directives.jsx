function Title() {
  const title = "Build"; // eslint-disable-next-line no-undef
  return <h2>{title}{BUILD_ID}</h2>;
}

function Version() {
  const label = "Version"; // oxlint-disable-next-line no-undef
  return <span>{label}{VERSION}</span>;
}

function Revision() {
  const label = "Revision"; /* eslint-disable-next-line no-undef */ // Provided at build time.
  return <span>{label}{REVISION}</span>;
}

function Build() {
  const title = /* eslint-disable-next-line no-undef */ "Build";
  return <h2>{title}{BUILD_ID}</h2>;
}

function Release() {
  const label = /* oxlint-disable-next-line no-undef */ "Release";
  return <span>{label}{RELEASE}</span>;
}

function Caption() {
  const title = "Build"; // eslint-disable-next-line no-warning-comments
  // TODO: Translate this title.
  return <h2>{title}</h2>;
}
