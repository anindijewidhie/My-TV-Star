import React, { ErrorInfo, ReactNode } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { FourColorBar } from './FourColorBar';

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
        <div className="min-h-screen bg-[#F8F7FA] text-[#0D0D12] flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full bg-white rounded-3xl border border-[#0D0D12]/15 overflow-hidden zepeto-card">
            <FourColorBar heightClass="h-2" />
            <div className="p-8 space-y-5">
              <div className="flex items-center gap-3 text-[#C25600]">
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
                className="w-full py-3.5 px-6 rounded-2xl font-bebas text-2xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors flex items-center justify-center gap-2 cn-press"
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
