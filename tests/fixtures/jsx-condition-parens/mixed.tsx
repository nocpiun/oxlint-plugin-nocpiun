const view = (
  <>
    {a || b && <Card />}
    {a || b && renderItem()}
    {a || /* fallback */ b && "ready"}
    {loading ? null : a || b && renderItem()}
    {cached || ready && renderItem() || fallback}
    {enabled && (loading ? null : a || b && renderItem())}
    {cached ?? (a || b && "ready")}
  </>
);

const fallback = failed || ready && visible && <Content />;
