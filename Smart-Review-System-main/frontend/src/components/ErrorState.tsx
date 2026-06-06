import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => (
  <div className="bg-alert-red/5 border border-alert-red/20 rounded-lg p-6 text-center">
    <AlertCircle className="w-8 h-8 text-alert-red mx-auto mb-3" />
    <div className="text-sm font-semibold text-alert-red mb-1">Failed to load data</div>
    <div className="text-xs text-alert-red/80">{message || 'Please try refreshing the page'}</div>
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-3 px-4 py-2 bg-alert-red text-white text-xs font-medium rounded-md hover:opacity-90"
      >
        Retry
      </button>
    )}
  </div>
);

export default ErrorState;
