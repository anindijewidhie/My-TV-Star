import React, { ErrorInfo, ReactNode } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare readonly props: Readonly<ErrorBoundaryProps>;
  declare setState: (
    state: Partial<ErrorBoundaryState> | ((prevState: ErrorBoundaryState) => Partial<ErrorBoundaryState>)
  ) => void;

  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error.message || 'An unexpected error occurred in the studio.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error.includes('Missing or insufficient permissions')
          ? 'Please sign in with a verified Google account to publish, edit, or delete shared stars.'
          : parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Studio ErrorBoundary caught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8FA] text-[#0D0D12] flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full bg-white rounded-2xl border-4 border-[#0D0D12] overflow-hidden cn-shadow">
            <div className="h-3 w-full flex border-b-2 border-[#0D0D12]">
              <div className="w-24 h-full cn-checker-sm border-r-2 border-[#0D0D12]" />
              <div className="flex-1 h-full townsville-stripe" />
            </div>
            <div className="p-8 space-y-5">
              <div className="flex items-center gap-3 text-[#FF3300]">
                <AlertTriangle className="w-8 h-8 shrink-0" />
                <h1 className="font-bebas text-4xl leading-none uppercase">
                  Broadcast Interrupted
                </h1>
              </div>
              <p className="text-sm font-medium leading-relaxed text-zinc-700">
                {this.state.message}
              </p>
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full py-3.5 px-6 rounded-xl font-bebas text-2xl border-[3px] border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#99FF00] transition-colors flex items-center justify-center gap-2 cn-shadow-sm cn-press"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Reload Studio</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
