import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-muted/20 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-border p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-alert-red/10 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-10 h-10 text-alert-red" />
            </div>
            <div>
              <h2 className="text-xl font-black text-navy mb-2 tracking-tight">System Anomaly Detected</h2>
              <p className="text-muted-foreground text-sm">
                An unexpected error occurred in the application. Our team has been notified.
              </p>
            </div>
            
            {this.state.error && (
              <div className="bg-muted/30 p-4 rounded-xl text-left overflow-auto max-h-32 text-xs font-mono text-muted-foreground border border-border">
                {this.state.error.toString()}
              </div>
            )}

            <Button 
              className="w-full h-12 bg-navy hover:bg-navy/90 rounded-xl font-bold uppercase tracking-widest text-xs"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Recover Session
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
