const Component = class {};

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

export class RenderMethodClass {
  render() {
    return <div />;
  }
}

export class RenderFieldClass {
  render = () => <div />;
}

const badge = () => <span />;
export { badge as Badge };

export const WrappedComponent = memo(() => <div />);

function memo(component: unknown) {
  return component;
}
