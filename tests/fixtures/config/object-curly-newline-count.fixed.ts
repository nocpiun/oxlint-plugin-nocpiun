import {
  a,
  b,
  c,
  d,
  e
} from "lib";
export {
  a,
  b,
  c,
  d,
  e
};

export const four = { a, b, c, d };
export const five = {
  a,
  b,
  c,
  d,
  e
};
export const six = {
  a,
  b,
  c,
  d,
  e,
  f: 6
};
export const {
  id,
  name,
  role,
  email,
  status
} = source;

export type Row = {
  a: number
  b: number
  c: number
  d: number
  e: number
};
export interface Point {
  x: number
  y: number
  z: number
  w: number
  t: number
}
export enum Day {
  Mon,
  Tue,
  Wed,
  Thu,
  Fri
}
