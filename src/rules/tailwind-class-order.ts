import type { ESTree } from "@oxlint/plugins";
import { defineRule } from "@oxlint/plugins";
import {
  defaultTailwindVariantOrder,
  type TailwindVariantCategory
} from "../configs/tailwind.js";
import { getUnknownTailwindClasses } from "../utils/tailwind-class-order.js";

type ClassPosition = "start" | "end" | "preserve";

interface Options {
  order?: string[]
  variantOrder?: TailwindVariantCategory[]
  arbitraryVariantClassPosition?: ClassPosition
  unknownClassPosition?: ClassPosition
}

interface ClassLiteral {
  node: ESTree.Node
  content: string
  start: number
  end: number
  quote: string
}

const CALLEE_NAMES = new Set(["cn", "clsx", "classnames", "cva", "twJoin", "twMerge"]);

export default defineRule({
  meta: {
    type: "layout",
    docs: { description: "Enforce the configured order of Tailwind classes." },
    fixable: "code",
    schema: [{
      type: "object",
      properties: {
        order: { type: "array", items: { type: "string" }, minItems: 1 },
        variantOrder: {
          type: "array",
          items: { enum: [...defaultTailwindVariantOrder] },
          minItems: 1
        },
        arbitraryVariantClassPosition: { enum: ["start", "end", "preserve"] },
        unknownClassPosition: { enum: ["start", "end", "preserve"] }
      },
      additionalProperties: false
    }],
    messages: {
      order: "Incorrect Tailwind class order. Expected {{sorted}}."
    }
  },
  create(context) {
    const options = (context.options[0] ?? {}) as Options;
    const order = options.order ?? [];
    const variantOrder = options.variantOrder ?? defaultTailwindVariantOrder;
    const arbitraryVariantClassPosition = options.arbitraryVariantClassPosition ?? "end";
    const unknownClassPosition = options.unknownClassPosition ?? "preserve";
    const literals: ClassLiteral[] = [];

    function collect(node: ESTree.Node | null | undefined) {
      if(!node) return;
      const literal = readLiteral(node, context.sourceCode);
      if(literal) literals.push(literal);
    }

    return {
      JSXAttribute(node: ESTree.JSXAttribute) {
        if(node.name.type !== "JSXIdentifier") return;
        if(node.name.name !== "class" && node.name.name !== "className") return;
        if(!node.value) return;

        if(node.value.type === "JSXExpressionContainer") {
          collect(node.value.expression);
        } else {
          collect(node.value);
        }
      },

      CallExpression(node: ESTree.CallExpression) {
        if(!getCalleeName(node.callee)) return;
        for(const argument of node.arguments) {
          if(argument.type === "SpreadElement") continue;
          collect(argument);
        }
      },

      "Program:exit"() {
        if(!literals.length || !order.length) return;

        const classes = [...new Set(literals.flatMap(({ content }) => getClassNames(content)))];
        const unknownClasses = getUnknownClasses(context, classes);
        const seen = new Set<string>();

        for(const literal of literals) {
          if(seen.has(`${literal.start}:${literal.end}`)) continue;
          seen.add(`${literal.start}:${literal.end}`);
          const fixed = sortClassContent(
            literal.content,
            order,
            unknownClasses,
            variantOrder,
            arbitraryVariantClassPosition,
            unknownClassPosition
          );
          if(fixed === literal.content) continue;

          context.report({
            node: literal.node,
            messageId: "order",
            data: { sorted: `${literal.quote}${fixed}${literal.quote}` },
            fix: (fixer) => fixer.replaceTextRange([literal.start, literal.end], `${literal.quote}${fixed}${literal.quote}`)
          });
        }
      }
    };

    function getUnknownClasses(ruleContext: typeof context, classes: string[]) {
      const settings = ruleContext.settings["nocpiun"];
      let entrypoint: unknown;
      if(settings && typeof settings === "object") {
        entrypoint = (settings as { tailwindEntrypoint?: unknown }).tailwindEntrypoint;
      }
      return getUnknownTailwindClasses(
        typeof entrypoint === "string" ? entrypoint : undefined,
        ruleContext.cwd,
        classes
      );
    }
  }
});

function readLiteral(node: ESTree.Node, sourceCode: { getText(node?: ESTree.Node | null): string }): ClassLiteral | undefined {
  if(node.type === "TemplateLiteral") {
    if(node.expressions.length || node.quasis.length !== 1) return;
  } else if(node.type !== "Literal") {
    return;
  }

  const raw = sourceCode.getText(node);
  const quote = raw[0];
  if(!["'", "\"", "`"].includes(quote) || raw.at(-1) !== quote) return;
  if(node.type === "TemplateLiteral" && raw.includes("${")) return;

  return {
    node,
    content: raw.slice(1, -1),
    start: node.range[0],
    end: node.range[1],
    quote
  };
}

function getCalleeName(callee: ESTree.Expression): string | undefined {
  if(callee.type === "Identifier") return CALLEE_NAMES.has(callee.name) ? callee.name : undefined;
  if(callee.type !== "MemberExpression" || callee.computed) return;
  if(callee.property.type !== "Identifier") return;
  return CALLEE_NAMES.has(callee.property.name) ? callee.property.name : undefined;
}

function getClassNames(content: string) {
  return [...content.matchAll(/\S+/g)].map((match) => match[0]);
}

function sortClassContent(
  content: string,
  order: string[],
  unknownClasses: Set<string>,
  variantOrder: TailwindVariantCategory[],
  arbitraryVariantClassPosition: ClassPosition,
  unknownClassPosition: ClassPosition
) {
  const matches = [...content.matchAll(/\S+/g)];
  if(matches.length < 2) return content;

  const tokens = matches.map((match) => match[0]);
  const variantRanks = new Map(variantOrder.map((category, index) => [category, index]));
  const infos = tokens.map((token, index) => ({
    token,
    index,
    rank: getRank(token, order),
    variants: parseClassToken(token).variants,
    arbitraryVariant: isArbitraryVariant(token)
  }));

  const orderedInfos = infos.filter((info) => info.rank !== undefined && !info.arbitraryVariant);
  const orderedSlots = orderedInfos.map((info) => info.index);
  const orderedTokens = orderedInfos
    .sort((a, b) => a.rank! - b.rank!
      || compareVariantSequences(a.variants, b.variants, variantRanks, variantOrder.length)
      || a.index - b.index)
    .map((info) => info.token);
  const sorted = [...tokens];
  orderedSlots.forEach((slot, index) => { sorted[slot] = orderedTokens[index]; });

  const withArbitraryVariants = moveClasses(
    sorted,
    (token) => isArbitraryVariant(token),
    arbitraryVariantClassPosition
  );
  const withUnknownClasses = moveClasses(
    withArbitraryVariants,
    (token) => unknownClasses.has(token),
    unknownClassPosition
  );

  if(tokens.every((token, index) => token === withUnknownClasses[index])) return content;
  let offset = 0;
  return content.replace(/\S+/g, () => withUnknownClasses[offset++]);
}

function moveClasses(
  tokens: string[],
  predicate: (token: string) => boolean,
  position: ClassPosition
) {
  if(position === "preserve") return tokens;
  const selected = tokens.filter(predicate);
  if(!selected.length) return tokens;
  const remaining = tokens.filter((token) => !predicate(token));
  return position === "start" ? [...selected, ...remaining] : [...remaining, ...selected];
}

function isArbitraryVariant(token: string) {
  return parseClassToken(token).variants.some((variant) => (
    variant === "*" || variant === "**" || variant.includes("[")
  ));
}

function compareVariantSequences(
  left: string[],
  right: string[],
  variantRanks: Map<TailwindVariantCategory, number>,
  unlistedRank: number
) {
  const length = Math.max(left.length, right.length);

  for(let index = 0; index < length; index++) {
    const leftVariant = left[index];
    const rightVariant = right[index];
    if(leftVariant === rightVariant) continue;

    const leftCategory = leftVariant ? getVariantCategory(leftVariant) : "base";
    const rightCategory = rightVariant ? getVariantCategory(rightVariant) : "base";
    const leftRank = leftCategory ? variantRanks.get(leftCategory) ?? unlistedRank : unlistedRank;
    const rightRank = rightCategory ? variantRanks.get(rightCategory) ?? unlistedRank : unlistedRank;
    if(leftRank !== rightRank) return leftRank - rightRank;
    return 0;
  }
  return 0;
}

const STRUCTURAL_VARIANTS = new Set([
  "first", "last", "only", "odd", "even",
  "first-of-type", "last-of-type", "only-of-type", "empty"
]);

const STATE_VARIANTS = new Set([
  "hover", "focus", "focus-within", "focus-visible", "active", "visited", "target",
  "disabled", "enabled", "checked", "indeterminate", "default", "required", "valid",
  "invalid", "in-range", "out-of-range", "placeholder-shown", "autofill", "read-only",
  "open", "closed", "inert", "modal", "fullscreen"
]);

const RESPONSIVE_VARIANTS = new Set(["sm", "md", "lg", "xl", "2xl"]);

function getVariantCategory(variant: string): TailwindVariantCategory | undefined {
  if(variant === "dark") return "dark";
  if(variant.startsWith("group-") || variant.startsWith("in-")) return "parent";
  if(variant.startsWith("peer-")) return "sibling";
  if(
    STRUCTURAL_VARIANTS.has(variant)
    || /^(?:nth|nth-last|nth-of-type|nth-last-of-type)-/.test(variant)
  ) return "structural";
  if(STATE_VARIANTS.has(variant) || variant.startsWith("not-")) return "state";
  if(variant.startsWith("aria-") || variant.startsWith("data-")) return "attribute";
  if(
    RESPONSIVE_VARIANTS.has(variant)
    || /^(?:max|min)-(?:sm|md|lg|xl|2xl)$/.test(variant)
  ) return "responsive";
}

function getRank(token: string, order: string[]) {
  const base = getBaseClass(token);
  for(let index = 0; index < order.length; index++) {
    const pattern = order[index];
    const target = pattern.includes(":") ? token : base;
    if(matchesPattern(target, pattern)) return index;
  }
}

function getBaseClass(token: string) {
  let base = parseClassToken(token).base;
  while(base.startsWith("!") || base.startsWith("-")) {
    base = base.slice(1);
  }
  return base;
}

function parseClassToken(token: string) {
  let bracketDepth = 0;
  let start = 0;
  const variants: string[] = [];

  for(let index = 0; index < token.length; index++) {
    const character = token[index];
    if(character === "[" || character === "(") {
      bracketDepth++;
    } else if(character === "]" || character === ")") {
      bracketDepth--;
    } else if(character === ":" && bracketDepth === 0) {
      variants.push(token.slice(start, index));
      start = index + 1;
    }
  }

  return { variants, base: token.slice(start) };
}

function matchesPattern(value: string, pattern: string) {
  const expression = [...pattern].map((character) => {
    if(character === "*") return ".*";
    return /[\\^$+?.()|{}[\]]/.test(character) ? `\\${character}` : character;
  }).join("");
  return new RegExp(`^${expression}$`).test(value);
}
