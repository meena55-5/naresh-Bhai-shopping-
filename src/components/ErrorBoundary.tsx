import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-dim flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface border border-border rounded-xl p-8 shadow-sm flex flex-col gap-4">
            <h1 className="font-headline text-headline-sm text-text-primary">
              Something went wrong
            </h1>
            <p className="font-body text-body-sm text-text-secondary">
              The marketplace encountered an unexpected error. Please reload to continue.
            </p>
            {this.state.errorMessage && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-xs font-mono text-red-700 dark:text-red-300 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors"
              >
                Reload Marketplace
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.clear();
                  } catch {
                    // Ignore storage clear errors
                  }
                  window.location.reload();
                }}
                className="px-4 py-2.5 rounded-lg border border-border text-text-secondary hover:bg-surface-dim font-body text-body-sm transition-colors"
              >
                Clear Cache &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
