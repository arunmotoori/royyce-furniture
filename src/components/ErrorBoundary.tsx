import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#151719] text-[#F2EEE5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#B89B54]/30 bg-[#101113] p-8 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] mb-3">Royyce Furniture</p>
            <h1 className="font-display text-2xl text-white mb-3">Unable to display this view</h1>
            <p className="text-sm text-[#F2EEE5]/70 mb-6 leading-relaxed">
              A network or permission error interrupted loading. Please refresh the page or return to the showroom home.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 border border-[#B89B54]/40 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] transition-colors"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
