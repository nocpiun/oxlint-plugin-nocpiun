declare function consume(...values: unknown[]): void;

class BaseComponent {}

function memo(component: unknown) {
  return component;
}

export class AudioComponent extends BaseComponent {
  volume = 1;
}

export class MarkdownRenderer {
  render(text: string) {
    return text.toUpperCase();
  }
}

export class StaticRender {
  static render() {
    return <div />;
  }
}

export class RendererWithGetter {
  get render() {
    return "x";
  }
}

export abstract class AbstractRenderer {
  abstract render(): string;
}

export function AllowedDeclaration() {
  return <div />;
}

export const API = () => 1;
export const Utility = function() {
  return 1;
};
export function LocalMarkup() {
  const element = <div />;
  consume(element);

  return null;
}

export const renderBadge = (label: string) => <span>{label}</span>;

export const useDialog = () => ({
  element: <div />,
  open: () => {}
});

export const RenderHtml = (renderToString: (node: unknown) => string) => (
  renderToString(<div />)
);

export const HasMarkup = (check: (node: unknown) => boolean) => (
  check(<div />) ? "yes" : "no"
);

export const MarkupObject = () => ({
  icon: <span />
});

export const WrappedComponent = memo(() => <div />);
export const WrappedFunction = memo(function() {
  return <div />;
});

const WrappedReference = () => <div />;
export default memo(WrappedReference);

const NotExported = () => <div />;
const NotExportedFunction = function() {
  return <div />;
};
class NotExportedClass extends BaseComponent {
  render() {
    return <div />;
  }
}

consume(NotExported, NotExportedFunction, NotExportedClass);
