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
    {cached || (ready && renderItem()) || fallback}
    {enabled && (loading ? null : a || (b && renderItem()))}
    {(a && b && c) && renderItem()}
    {(a && b && c || fallback) && renderItem()}
    {cached || (a && b && ready ? renderItem() : null)}
    {a && b || <Card />}
    {a && renderItem()}
    {a && "ready"}
    {a && b ? <Card /> : null}
    {a && b && ready ? <Card /> : null}
    {(a && b && ready) as boolean ? <Card /> : null}
    {active ? (a && b) && renderItem() : null}
    {format(active ? a && b && renderItem() : null)}
    {format(a && b && renderItem() || fallback)}
    <Button disabled={cached ?? (a && b && c)}/>
    <Button disabled={a && b && c}/>
    <Button disabled={loading ? false : a && b && c}/>
  </>
);

const enabled = a || b && c;
const message = a && b && "ready";
