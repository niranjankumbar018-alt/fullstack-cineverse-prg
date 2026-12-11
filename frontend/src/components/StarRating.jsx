import { Star } from 'lucide-react';

const StarRating = ({
  value = 0,
  onChange = null,
  size = 18,
  showLabel = false,
}) => {
  const interactive = typeof onChange === 'function';

  return (
    <div className="star-row" aria-label={`Rating ${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            className={`star-btn ${filled ? 'filled' : ''} ${
              interactive ? 'interactive' : ''
            }`}
            onClick={() => interactive && onChange(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              fill={filled ? 'currentColor' : 'none'}
              strokeWidth={1.8}
            />
          </button>
        );
      })}
      {showLabel && (
        <span style={{ marginLeft: '0.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {value ? `${Number(value).toFixed(1)} / 5` : 'No ratings'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
