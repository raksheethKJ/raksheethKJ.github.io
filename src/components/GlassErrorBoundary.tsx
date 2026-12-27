import { Component, type ReactNode } from 'react';

export interface GlassErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface GlassErrorBoundaryState {
  failed: boolean;
}

export class GlassErrorBoundary extends Component<
  GlassErrorBoundaryProps,
  GlassErrorBoundaryState
> {
  state: GlassErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): GlassErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(): void {
    // Gracefully fall back to non-refractive UI.
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
