const text = "Ready";
if(ready) show(text);
else hide();
while(pending)
  step();
for(const item of items)
  visit(item);
do
  step();
while(pending);
