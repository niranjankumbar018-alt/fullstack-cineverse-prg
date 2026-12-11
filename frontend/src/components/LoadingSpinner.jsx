const LoadingSpinner = ({ fullScreen = false, message = 'Loading cinema...' }) => {
  return (
    <div className={`spinner-wrap ${fullScreen ? 'fullscreen' : ''}`}>
      <div className="spinner-ring" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
};

export const MovieCardSkeleton = ({ count = 5 }) => {
  return (
    <div className="movies-grid">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-poster" />
          <div className="skeleton-line" style={{ width: '75%' }} />
          <div className="skeleton-line" style={{ width: '45%', height: '10px' }} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSpinner;
