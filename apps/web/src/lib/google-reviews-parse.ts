import type { GoogleReview, GoogleReviews } from "@/types";

/**
 * Turns a Places API (New) Place Details response (`rating,userRatingCount,reviews`) into what the site shows. Pure,
 * so tests/google-reviews.test.mts can run it without a key; lib/google-reviews.ts does the request.
 *
 * - The text is the original (`originalText`), so nothing shown is Google's machine translation; `text` only stands in
 *   when Google sends no original.
 * - A review without text or without an author is left out: a rating alone has nothing to read. The pages say so,
 *   since Google's policies ask for a notice of how reviews are ordered and filtered.
 * - Links and the photo are kept only when they are https, so a malformed value can never become a `javascript:` link.
 * - Google's order is kept (relevance, the API's default): the notice says so.
 */
type PlacesText = { text?: unknown };
type PlacesReview = {
  rating?: unknown;
  text?: PlacesText;
  originalText?: PlacesText;
  relativePublishTimeDescription?: unknown;
  authorAttribution?: { displayName?: unknown; uri?: unknown; photoUri?: unknown };
  googleMapsUri?: unknown;
};
type PlacesDetails = { rating?: unknown; userRatingCount?: unknown; reviews?: unknown };

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function httpsUrl(value: unknown): string | null {
  const s = str(value);
  if (!s) return null;
  try {
    return new URL(s).protocol === "https:" ? s : null;
  } catch {
    return null;
  }
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parseReview(raw: PlacesReview): GoogleReview | null {
  const text = str(raw.originalText?.text) || str(raw.text?.text);
  const author = str(raw.authorAttribution?.displayName);
  if (!text || !author) return null;
  const rating = num(raw.rating);
  return {
    author,
    authorUri: httpsUrl(raw.authorAttribution?.uri),
    authorPhotoUri: httpsUrl(raw.authorAttribution?.photoUri),
    rating: rating !== null && rating >= 1 && rating <= 5 ? rating : 0,
    text,
    relativeTime: str(raw.relativePublishTimeDescription) || null,
    mapsUri: httpsUrl(raw.googleMapsUri),
  };
}

export function parseGoogleReviews(body: unknown): GoogleReviews {
  const details: PlacesDetails = body && typeof body === "object" ? (body as PlacesDetails) : {};
  const list = Array.isArray(details.reviews) ? (details.reviews as PlacesReview[]) : [];
  const total = num(details.userRatingCount);
  return {
    rating: num(details.rating),
    total: total !== null ? Math.round(total) : null,
    reviews: list
      .filter((r): r is PlacesReview => Boolean(r) && typeof r === "object")
      .map(parseReview)
      .filter((r): r is GoogleReview => r !== null),
  };
}
