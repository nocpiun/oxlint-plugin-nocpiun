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
