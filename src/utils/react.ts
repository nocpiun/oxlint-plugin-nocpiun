import type { ESTree, Scope, SourceCode } from "@oxlint/plugins";

export type ComponentFunction = ESTree.Function | ESTree.ArrowFunctionExpression;

export function isComponentName(name: string) {
  return /^[A-Z][A-Za-z0-9]*$/.test(name);
}

export function isFunction(node: ESTree.Node): node is ComponentFunction {
  return (
    node.type === "FunctionDeclaration"
    || node.type === "FunctionExpression"
    || node.type === "ArrowFunctionExpression"
  );
}

function isExpressionWrapper(node: ESTree.Node) {
  return (
    node.type === "TSAsExpression"
    || node.type === "TSSatisfiesExpression"
    || node.type === "TSNonNullExpression"
    || node.type === "TSTypeAssertion"
    || node.type === "ParenthesizedExpression"
  );
}

export function unwrap(node: ESTree.Node) {
  while(isExpressionWrapper(node)) node = node.expression;
  return node;
}

// Resolve the nearest binding, including shadows of React imports.
function reactImport(node: ESTree.Node, sourceCode: SourceCode): string | undefined {
  if(node.type !== "Identifier") return;
  for(let scope: Scope | null = sourceCode.getScope(node); scope; scope = scope.upper) {
    const binding = scope.set.get(node.name);
    if(!binding) continue;
    const specifier = binding.defs[0]?.node;
    if(
      !specifier
      || specifier.parent?.type !== "ImportDeclaration"
      || specifier.parent.source.value !== "react"
      || specifier.parent.importKind === "type"
    ) return;
    if(
      specifier.type === "ImportNamespaceSpecifier"
      || specifier.type === "ImportDefaultSpecifier"
    ) return "default";
    if(specifier.type !== "ImportSpecifier" || specifier.importKind === "type") return;
    return specifier.imported.type === "Identifier" ? specifier.imported.name : String(specifier.imported.value);
  }
}

function propertyName(key: ESTree.Node, computed: boolean) {
  if(key.type === "Identifier" && !computed) return key.name;
  if(key.type === "Literal" && typeof key.value === "string") return key.value;
}

function reactMember(expression: ESTree.Node, sourceCode: SourceCode) {
  const node = unwrap(expression);
  if(node.type !== "MemberExpression") return reactImport(node, sourceCode);
  if(reactImport(unwrap(node.object), sourceCode) !== "default") return;
  return propertyName(node.property, node.computed);
}

type Result = "element" | "empty" | "other";

// Every alternative must be supported, and at least one must produce an element.
function combine(left: Result, right: Result): Result {
  if(left === "other" || right === "other") return "other";
  return left === "element" || right === "element" ? "element" : "empty";
}

function resultOf(expression: ESTree.Node, sourceCode: SourceCode): Result {
  const node = unwrap(expression);
  switch(node.type) {
    case "JSXElement":
    case "JSXFragment":
      return "element";
    case "CallExpression": {
      const name = reactMember(node.callee, sourceCode);
      return name === "createElement" || name === "cloneElement" ? "element" : "other";
    }
    case "Literal":
      return node.value === null ? "empty" : "other";
    case "Identifier":
      return node.name === "undefined" && sourceCode.isGlobalReference(node) ? "empty" : "other";
    case "ConditionalExpression":
      return combine(resultOf(node.consequent, sourceCode), resultOf(node.alternate, sourceCode));
    case "LogicalExpression": {
      const right = resultOf(node.right, sourceCode);
      // Allow the common guard idiom even when the condition can be false.
      if(node.operator === "&&") {
        const guard = unwrap(node.left);
        if(guard.type === "Literal" && !guard.value) return resultOf(guard, sourceCode);
        if(guard.type === "Identifier" && guard.name === "undefined") return resultOf(guard, sourceCode);
        return right === "element" ? "element" : "other";
      }
      return combine(resultOf(node.left, sourceCode), right);
    }
    case "SequenceExpression":
      return resultOf(node.expressions[node.expressions.length - 1], sourceCode);
    default:
      return "other";
  }
}

// Only descend through statements. A nested function owns its own returns.
function collectReturns(node: ESTree.Node, returns: ESTree.ReturnStatement[]) {
  switch(node.type) {
    case "ReturnStatement":
      returns.push(node);
      break;
    case "BlockStatement":
      for(const statement of node.body) collectReturns(statement, returns);
      break;
    case "IfStatement":
      collectReturns(node.consequent, returns);
      if(node.alternate) collectReturns(node.alternate, returns);
      break;
    case "SwitchStatement":
      for(const branch of node.cases) {
        for(const statement of branch.consequent) collectReturns(statement, returns);
      }
      break;
    case "TryStatement":
      collectReturns(node.block, returns);
      if(node.handler) collectReturns(node.handler.body, returns);
      if(node.finalizer) collectReturns(node.finalizer, returns);
      break;
    case "LabeledStatement":
    case "ForStatement":
    case "ForInStatement":
    case "ForOfStatement":
    case "WhileStatement":
    case "DoWhileStatement":
    case "WithStatement":
      collectReturns(node.body, returns);
  }
}

function analyzeReturns(fn: ComponentFunction, sourceCode: SourceCode) {
  const returns: ESTree.ReturnStatement[] = [];
  if(fn.generator || !fn.body) return { result: "other", returns };
  if(fn.body.type !== "BlockStatement") return { result: resultOf(fn.body, sourceCode), returns };

  collectReturns(fn.body, returns);
  let result: Result = returns.length ? "empty" : "other";
  for(const statement of returns) {
    if(!statement.argument) continue;
    result = combine(result, resultOf(statement.argument, sourceCode));
    if(result === "other") break;
  }
  return { result, returns };
}

export function returnsElement(fn: ComponentFunction, sourceCode: SourceCode) {
  return analyzeReturns(fn, sourceCode).result === "element";
}

export function functionComponent(fn: ComponentFunction, sourceCode: SourceCode) {
  let expression: ESTree.Expression | ESTree.Function = fn;
  let forwardRef = false;
  while(true) {
    const parent: ESTree.Node = expression.parent;
    if(isExpressionWrapper(parent)) {
      expression = parent;
    } else if(
      parent.type === "CallExpression"
      && parent.arguments[0] === expression
    ) {
      const name = reactMember(parent.callee, sourceCode);
      if(name !== "memo" && name !== "forwardRef") return;
      if(name === "forwardRef" && unwrap(expression) === fn) forwardRef = true;
      expression = parent;
    } else {
      break;
    }
  }

  const { parent } = expression;
  if(parent.type === "VariableDeclarator" && parent.init === expression) {
    if(parent.id.type !== "Identifier" || !isComponentName(parent.id.name)) return;
  } else if(parent.type === "ExportDefaultDeclaration") {
    const direct = unwrap(expression) === fn;
    if(direct && fn.id && !isComponentName(fn.id.name)) return;
  } else if(
    fn.type !== "FunctionDeclaration"
    || !fn.id
    || !isComponentName(fn.id.name)
  ) {
    return;
  }

  const { result, returns } = analyzeReturns(fn, sourceCode);
  if(result !== "element") return;
  return { expression, forwardRef, returns };
}

export function isReactClass(node: ESTree.Class, sourceCode: SourceCode) {
  if(!node.superClass) return false;
  const base = reactMember(node.superClass, sourceCode);
  if(base !== "Component" && base !== "PureComponent") return false;

  return node.body.body.some((member) => {
    if(
      member.type !== "MethodDefinition"
      && member.type !== "PropertyDefinition"
    ) return false;
    if(member.static || propertyName(member.key, member.computed) !== "render") return false;
    if(member.type === "MethodDefinition" && member.kind !== "method") return false;
    const fn = member.value && unwrap(member.value);
    return !!fn && isFunction(fn) && analyzeReturns(fn, sourceCode).result !== "other";
  });
}
