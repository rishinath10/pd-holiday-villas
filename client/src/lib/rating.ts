import type { Villa } from '../types';

/** Airbnb only shows an average from 3 reviews up; below that we say "New". */
export const MIN_REVIEWS_FOR_RATING = 3;

export function hasRating(v: Pick<Villa, 'rating' | 'reviewsCount'>): boolean {
  return v.reviewsCount >= MIN_REVIEWS_FOR_RATING && v.rating > 0;
}

/** Score and caption for a villa's Airbnb rating, e.g. "4.88" / "(26 Airbnb reviews)". */
export function ratingText(v: Pick<Villa, 'rating' | 'reviewsCount'>): { score: string; detail: string } {
  if (!hasRating(v)) return { score: 'New', detail: 'on Airbnb' };
  return { score: v.rating.toFixed(2).replace(/0$/, ''), detail: `(${v.reviewsCount} Airbnb reviews)` };
}
