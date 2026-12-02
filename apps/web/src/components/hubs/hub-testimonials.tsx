import { googleReviewsEnabled } from "@/lib/google-reviews";
import { HubReviews } from "./hub-reviews";

/**
 * The country pages' and /zapitvane's Google reviews block: the browser-side `HubReviews` once the server has the
 * Places key and the Place ID, nothing before (read at build time, as the pages are static). Why the reviews load in
 * the browser, and what they cost: lib/google-reviews.ts.
 */
export function HubTestimonials() {
  return googleReviewsEnabled() ? <HubReviews /> : null;
}
