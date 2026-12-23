const view = (
  <>
    {a || b && <Card />}
    {a || b && renderItem()}
    {a || /* fallback */ b && "ready"}
    {loading ? null : a || b && renderItem()}
  </>
);

const fallback = failed || ready && visible && <Content />;
