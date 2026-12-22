const view = (
  <section>
    {(user && user.active) && <Badge />}
    {(a && b) && renderItem()}
    {(a && b) && "ready"}
    {(ready && !loading && canView()) && <></>}
    {((ready || cached) && user) && (
      <Card />
    )}
    {(ready && (owner || admin)) && <Controls />}
    {((ready) && (visible)) && <span />}
    {((first && second) && <Item />)}
    {(a && /* inside */ b) /* after */ && <Icon />}
    {(loggedIn // keep this comment
      && hasAccess) && <Editor />}
    <Dialog footer={(ready && visible) && <Footer />}/>
  </section>
);

function render() {
  return (hasData && enabled) && <Panel />;
}

const node = (ready && visible) && (<Button /> satisfies React.ReactNode);
const fallback = failed || ((ready && visible) && <Content />);
