import {
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from "vitest";

export const api = [
  beforeEach, describe, expect, expectTypeOf, it, vi
];
export const flags = {
  verbose: true,
  watch: false
};
export const compact = { a, b, c, d };
export const inline = run(a, b, c, d);
export const args = run(
  a,
  b,
  c,
  d,
  e
);
export const matrix = new Matrix(
  a,
  b,
  c,
  d,
  e,
  f
);
export function sum(
  a,
  b,
  c,
  d,
  e
) { return a + b + c + d + e; }
export const point = new Point(
  x,
  y
);
export function pair(
  left: number,
  right: number
) {
  if(
    left > 0
    && right > 0
  ) return [left, right];

  return [];
}
export type Tuple<
  A, B, C, D, E
> = [A, B, C, D, E];
