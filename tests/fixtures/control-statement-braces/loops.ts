while(ready) advance();
do step(); while(pending);
for(let i = 0; i < count; i++) visit(i);
for(const key in record) visit(key);
for(const item of items) if(item) visit(item);
while(advance());
for(;;);

export async function visitRows() {
  for await (const row of stream) visit(row);
}
