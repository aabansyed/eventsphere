import { Component } from 'react';

/** WebGL / 3D crash kare to poori site na toote, bas 3D hissa chhup jaye. */
export default class ThreeBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err) {
    console.warn('[3D] disabled:', err?.message || err);
  }

  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}