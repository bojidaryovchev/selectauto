import "server-only";
import type { GoogleReviews } from "@/types";
import { parseGoogleReviews } from "./google-reviews-parse";

/**
 * The business's Google reviews from the **Places API (New)** Place Details endpoint, for /otzivi, the country pages
 * and /zapitvane. Only POST /api/google-reviews calls it, from the visitor's browser (components/reviews,
 * components/hubs/hub-reviews.tsx); no page renders it on the server.
 *
 * ── Never cached ──
 * Google Maps Platform's terms forbid caching Places content: only the place ID may be kept (and coordinates for 30
 * days). EEA Terms of Service §3.3.2(b) and the standard ones §3.2.3(b); Service Specific Terms §15. So every call
 * asks Google again (`cache: "no-store"`), and nothing Google returns is put in a page's HTML, Next's cache, the
 * database or the CDN. That makes every call billed: `reviews` is the Place Details Enterprise + Atmosphere SKU,
 * 1,000 free a month, then $25 per 1,000 (pricing list, 2.12.2026). Three things keep the count down: the browser asks
 * only when a section is about to show, the route answers bots with 403 before calling Google (BotID), and the Google
 * Cloud key's daily quota is the hard cap (32 a day stays inside the free 1,000; Google's own example).
 *
 * ── What Google returns ──
 * At most five reviews, ordered by relevance; `userRatingCount` is the true total. `languageCode=bg` gives Google's
 * Bulgarian relative dates; the text shown is the original (lib/google-reviews-parse.ts).
 *
 * ── Env-gated + fail-open ──
 * `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACES_ID`, server-only (never `NEXT_PUBLIC_`). Without both, nothing asks for
 * reviews and the pages show their fallback. On any upstream error `getGoogleReviews()` returns null, and so do the
 * pages.
 *
 * ── Schema note ──
 * Shown as CONTENT only. A business marking up its OWN Google reviews with Review/AggregateRating is ineligible for
 * star rich results (Google's self-serving review policy), so no page emits review schema.
 */

/** Both settings are present, so the pages ask for reviews. Read at build time on the static pages. */
export function googleReviewsEnabled(): boolean {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACES_ID);
}

/** The public Google Maps profile, built from the Place ID (which may be stored), or null without one. */
export function googleProfileUrl(): string | null {
  const placeId = process.env.GOOGLE_PLACES_ID;
  return placeId ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(placeId)}` : null;
}

/** The rating, the count and the reviews, fresh from Google, or null if unconfigured or unavailable. */
export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACES_ID;
  if (!apiKey || !placeId) return null;

  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=bg`;

  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: {
        "X-Goog-Api-Key": apiKey,
        // Only the fields shown. `reviews` sets the SKU (Enterprise + Atmosphere); the other two are a lower one.
        "X-Goog-FieldMask": "rating,userRatingCount,reviews",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[google-reviews] Places API HTTP ${res.status}`);
      return null;
    }
    return parseGoogleReviews(await res.json());
  } catch (error) {
    console.error("[google-reviews] fetch failed", error);
    return null;
  }
}
