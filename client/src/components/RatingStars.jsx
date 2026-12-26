import React from 'react';
import { Star } from 'lucide-react';

export const RatingStars = ({ rating = 0, reviewCount, size = 14, showValue = true }) => {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = i <= Math.floor(rounded);
          const half = !filled && i - 0.5 === rounded;
          return (
            <Star
              key={i}
              size={size}
              className={
                filled || half
                  ? 'fill-[#C88A1E] text-[#C88A1E]'
                  : 'fill-transparent text-[#D0CFC7]'
              }
              strokeWidth={1.6}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="price-num text-xs font-medium text-ink">{Number(rating).toFixed(1)}</span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-ink-subtle">({reviewCount})</span>
      )}
    </div>
  );
};

export default RatingStars;
