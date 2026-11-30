import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  routeName?: string;
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[Clearly ErrorBoundary:${this.props.routeName ?? 'app'}]`, error, info);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        role="alert"
        aria-live="assertive"
        data-surface="paper"
        className="grid-swiss sec-pad"
      >
        <div className="col-1-3">
          <span className="t-micro">(Recovery)</span>
        </div>
        <div className="col-5-12 space-y-6 border-2 border-[var(--ink)] p-6">
          <h2 className="t-h2">
            Interruption on {this.props.routeName ?? 'this route'}.
          </h2>
          <p className="t-body">
            Your progress, urge logs, and pact state remain safely preserved in local storage.
          </p>
          <p className="t-micro t-num border-t border-[var(--ink)] pt-3">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            className="btn-primary"
          >
            Restore route
          </button>
        </div>
      </section>
    );
  }
}
