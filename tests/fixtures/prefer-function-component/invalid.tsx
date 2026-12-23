import { Component, PureComponent } from "react";

export const ArrowComponent = () => {
  if(true) {
    return <div />;
  }

  return null;
};
export const FunctionExpression = function() {
  return <div />;
};
export default () => <span />;

export class LegacyComponent extends Component {
  render() {
    return <div />;
  }
}

export const ClassExpression = class extends Component {
  render() {
    return <div />;
  }
};

const ReferencedArrow = () => <div />;
export { ReferencedArrow };

export class RenderMethodClass extends PureComponent {
  render() {
    return <div />;
  }
}

export class RenderFieldClass extends Component {
  render = () => <div />;
}

const Badge = () => <span />;
export { Badge as badge };

export const FragmentComponent = () => <></>;
export const AsyncComponent = async () => <main />;
