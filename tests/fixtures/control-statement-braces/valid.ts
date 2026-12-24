if(self) throw new Error();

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
}

if(failed) {
  retry();
} else if(pending) {
  wait();
} else {
  finish();
}

while(ready) {
  advance();
}

do {
  step();
} while(pending);

for(let i = 0; i < count; i++) {
  if(skip(i)) continue;
  visit(i);
}

for(const key in record) {
  visit(key);
}

for(const item of items) {
  visit(item);
}

export async function visitRows() {
  for await (const row of stream) {
    visit(row);
  }
}

while(advance()) {
}
