const view = (
  <>
    {ready && <Card />}
    {!loading && <Card />}
    {user?.active && <Badge />}
    {count > 0 && <List />}
    {canRead(user, role) && <Content />}
    {(ready && visible) && <Card />}
    {((ready && visible)) && (<Card />)}
    {(/* before */ a && b /* after */) && <></>}
    {(a || b) && <Card />}
    {(a ?? b) && <Card />}
    {a || (b && <Card />)}
    {a || (b && "ready")}
    {a && b || <Card />}
    {a && renderItem()}
    {a && "ready"}
    {a && b ? <Card /> : null}
    <Button disabled={a && b && c}/>
  </>
);

const enabled = a || b && c;
const message = a && b && "ready";
