import type { ESTree, SourceCode } from "@oxlint/plugins";

export function enclosingParens(sourceCode: SourceCode, node: ESTree.ConditionalExpression) {
  const open = sourceCode.getTokenBefore(node);
  if(open?.value !== "(") return;

  // A comma followed by ")" is a trailing comma on a sole argument.
  let close = sourceCode.getTokenAfter(node);
  if(close?.value === ",") close = sourceCode.getTokenAfter(close);
  if(close?.value === ")") return { open, close };
}
