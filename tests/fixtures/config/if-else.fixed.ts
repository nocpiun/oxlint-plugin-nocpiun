if(self) throw new Error();
if(debug) {
  log();
}

if(disposed) {
  item.dispose();
} else {
  store.add(item);
}

if(ready) {
  if(debug) log();
  start();
} else if(pending) {
  wait();
} else {
  finish();
}
