class Component {}

function memo(component: unknown) {
  return component;
}

export function AllowedDeclaration() {
  return <div />;
}

export const API = () => 1;
export const Utility = function() {
  return 1;
};
export const LocalMarkup = () => {
  const element = <div />;
  void element;
  return null;
};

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
class NotExportedClass extends Component {
  render() {
    return <div />;
  }
}

void NotExported;
void NotExportedFunction;
void NotExportedClass;
