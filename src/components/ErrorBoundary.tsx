import React from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

const ErrorFallback = () => (
  <div className="min-h-screen flex items-center justify-center p-6 bg-base text-center">
    <div className="glass p-8 rounded-3xl space-y-4 max-w-sm">
      <h2 className="text-2xl font-serif text-ink">Compass is taking a quiet moment.</h2>
      <p className="text-ink/60">Something went wrong, but we're here for you. Let's try again in a few seconds.</p>
      <button 
        onClick={() => window.location.reload()}
        className="w-full py-3 bg-primary text-white rounded-xl font-medium squishy"
      >
        Refresh Sanctuary
      </button>
    </div>
  </div>
);

export const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ children }) => {
  return (
    <ReactErrorBoundary FallbackComponent={ErrorFallback}>
      {children}
    </ReactErrorBoundary>
  );
};
