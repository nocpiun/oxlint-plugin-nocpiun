import R, { Component, Component as Base, PureComponent } from "react";
import * as React from "react";

class local extends Component {
  render() { return null; }
}

const Legacy = class extends PureComponent {
  render = () => <div />;
};

export class Old extends React.Component {
  render = function() { return R.createElement("div"); };
}

class Maybe extends Base {
  render() { return ready ? <span /> : undefined; }
}

class Empty extends Component {
  render() {}
}

class Missing extends Component {}
class Indirect extends Missing {
  render() { return <div />; }
}
class Utility {
  render() { return <div />; }
}
class Static extends Base {
  static render() { return <div />; }
}
class Getter extends Base {
  get render() { return <div />; }
}
class Mixed extends Component {
  render() { return ready ? <div /> : "pending"; }
}
class Other extends Base {
  render() { return renderHtml(); }
}
class Sequence extends Base {
  *render() { yield 1; return <div />; }
}
function shadow(Base) {
  class Shadow extends Base {
    render() { return <div />; }
  }
}
