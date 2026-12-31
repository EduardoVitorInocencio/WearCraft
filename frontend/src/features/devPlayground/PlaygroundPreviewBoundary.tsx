import { Component, type ErrorInfo, type ReactNode } from 'react';

interface PlaygroundPreviewBoundaryProps {
  readonly title: string;
  readonly description: string;
  readonly resetKey: string;
  readonly children: ReactNode;
}

interface PlaygroundPreviewBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string | null;
}

/**
 * Isolates rendering errors within a single Component Playground variant preview
 * so a broken component never takes down the entire `/dev/components` page.
 */
export class PlaygroundPreviewBoundary extends Component<
  PlaygroundPreviewBoundaryProps,
  PlaygroundPreviewBoundaryState
> {
  override state: PlaygroundPreviewBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): PlaygroundPreviewBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unknown preview error',
    };
  }

  override componentDidUpdate(prevProps: PlaygroundPreviewBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error state is rendered inline via role="alert" for visual debugging.
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-card border border-destructive bg-surface p-4 text-sm text-destructive"
        >
          <p className="font-semibold">{this.props.title}</p>
          <p className="mt-1 text-xs text-foreground-muted">{this.props.description}</p>
          {this.state.errorMessage ? (
            <p className="mt-2 font-mono text-xs">{this.state.errorMessage}</p>
          ) : null}
        </div>
      );
    }

    return this.props.children;
  }
}
