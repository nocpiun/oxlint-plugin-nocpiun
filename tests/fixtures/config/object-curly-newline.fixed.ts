import {
  readFile,
  writeFile
} from "node:fs";

export {
  readFile,
  writeFile
};

this._register({
  dispose: () => {
    attributes.forEach((name, index) => {
      const value = previous[index];
      if(value === null) {
        panel.removeAttribute(name);
      } else {
        panel.setAttribute(name, value);
      }
    });
  }
});

export const options = {
  name: "widget",
  visible: true
};

export const inline = { visible: true };
export const expanded = {
  visible: true
};
export const {
  first,
  second
} = source;
export const values = [1,
  2];

export type Pair = {
  left: number
  right: number
};

export interface Point {
  x: number
  y: number
}

export enum Direction {
  Left,
  Right
}
