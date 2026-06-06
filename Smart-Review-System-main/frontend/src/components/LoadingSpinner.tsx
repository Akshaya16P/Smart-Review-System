import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
    <div className="w-10 h-10 border-[3px] border-navy/20 border-t-navy rounded-full animate-spin" />
    {message && <p className="text-sm text-muted-foreground">{message}</p>}
  </div>
);

export default LoadingSpinner;
