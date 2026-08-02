import React from 'react';
import { Star } from './Icons';

const STAR_COLOR = 'var(--color-coffee)';
const EMPTY_COLOR = 'var(--color-border)';

const RatingStars = ({ rating = 0, size = 12 }) => {
  const clamped = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <span className="rating-stars" style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      {Array.from({ length: 5 }, (_, i) => {
        const value = clamped - i;
        const fillRatio = value >= 1 ? 1 : value > 0 ? value : 0;
        return (
          <span
            key={i}
            className="rating-star"
            style={{ position: 'relative', display: 'inline-block', width: size, height: size }}
          >
            <Star
              size={size}
              fill="none"
              style={{ color: EMPTY_COLOR, position: 'absolute', top: 0, left: 0 }}
            />
            {fillRatio > 0 && (
              <span style={{ position: 'absolute', top: 0, left: 0, width: `${fillRatio * 100}%`, height: '100%', overflow: 'hidden' }}>
                <Star size={size} fill={STAR_COLOR} style={{ color: STAR_COLOR, display: 'block' }} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
};

export default RatingStars;
