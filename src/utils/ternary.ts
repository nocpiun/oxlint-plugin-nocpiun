import type { ESTree, SourceCode, Token } from "@oxlint/plugins";

export interface EnclosingParens {
  open: Token
  close: Token
}

export interface TernaryContext {
  firstToken: Token
  previousToken: Token | null
  nextToken: Token | null
  leadingComments: ESTree.Comment[]
  enclosingParens?: EnclosingParens
  startsOnOwnLine: boolean
}

export function enclosingParens(sourceCode: SourceCode, node: ESTree.ConditionalExpression) {
  const open = sourceCode.getTokenBefore(node);
  if(open?.value !== "(") return;

  // A comma followed by ")" is a trailing comma on a sole argument.
  let close = sourceCode.getTokenAfter(node);
  if(close?.value === ",") close = sourceCode.getTokenAfter(close);
  if(close?.value === ")") return { open, close };
}

export function ternaryContext(sourceCode: SourceCode, node: ESTree.ConditionalExpression): TernaryContext {
  const firstToken = sourceCode.getFirstToken(node)!;
  const previousToken = sourceCode.getTokenBefore(firstToken);
  const nextToken = sourceCode.getTokenAfter(node);
  const leadingComments = sourceCode.getCommentsBefore(firstToken).filter((comment) => (
    (!previousToken || comment.range[0] > previousToken.range[1])
    && !(
      previousToken?.value === ","
      && comment.loc.start.line === previousToken.loc.end.line
      && comment.loc.end.line < firstToken.loc.start.line
    )
  ));
  const enclosing = enclosingParens(sourceCode, node);
  return {
    firstToken,
    previousToken,
    nextToken,
    leadingComments,
    enclosingParens: enclosing,
    startsOnOwnLine: !previousToken || previousToken.loc.end.line < firstToken.loc.start.line
  };
}
