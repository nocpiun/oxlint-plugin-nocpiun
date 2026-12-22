const view = (
  <>
    {a || b && <Card />}
    {a || b && renderItem()}
    {a || /* fallback */ b && "ready"}
  </>
);

const fallback = failed || ready && visible && <Content />;
