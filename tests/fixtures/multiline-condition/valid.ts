if(a || b) short();
if(a ?? b) skip();
while(a && b) skip();
if(
  a
  && (b || c)
) ok();
