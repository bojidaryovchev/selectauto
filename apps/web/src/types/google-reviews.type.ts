/** One Google review as the site shows it (lib/google-reviews-parse.ts builds it from the Places API's Review). */
export type GoogleReview = {
  /** The author's display name. */
  author: string;
  /** The author's Google Maps profile, linked from the name; null when Google sends none. */
  authorUri: string | null;
  /** The author's profile photo; null when Google sends none. */
  authorPhotoUri: string | null;
  /** 1–5 stars; 0 when Google sends no rating. */
  rating: number;
  /** The text in its original language. */
  text: string;
  /** Google's own relative date in Bulgarian („преди месец"). */
  relativeTime: string | null;
  /** The review itself on Google Maps (required: every review links to its source). */
  mapsUri: string | null;
};

/** The business's rating, its review count and up to five reviews, in Google's order. */
export type GoogleReviews = {
  rating: number | null;
  total: number | null;
  reviews: GoogleReview[];
};
