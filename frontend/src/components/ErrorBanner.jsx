import { AlertTriangle, RotateCcw } from 'lucide-react';

const ErrorBanner = ({ message, onRetry }) => {
  if (!message) return null;

  return (
    <div className="error-banner" role="alert">
      <AlertTriangle size={28} color="#f87171" />
      <p style={{ color: '#fecaca', fontWeight: 500 }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={onRetry}>
          <RotateCcw size={15} /> Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
