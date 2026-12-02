"use client";

import { useGoogleReviews } from "@/hooks/use-google-reviews";
import { GoogleMapsLogo } from "../google-maps-logo";
import { ReviewsNotice } from "../reviews-notice";
import { ReviewCard } from "./review-card";
import { ReviewStars } from "./review-stars";
import { ReviewsCta } from "./reviews-cta";
import { ReviewsFallback } from "./reviews-fallback";
import { ReviewsSkeleton } from "./reviews-skeleton";

/**
 * The reviews on /otzivi. Google's terms forbid caching its reviews, so the page's HTML carries none: the browser asks
 * POST /api/google-reviews as the page opens (hooks/use-google-reviews.ts) and shows the placeholders meanwhile.
 *
 * - `enabled` (the server has the key and the Place ID): without it nothing is asked and the Google panel shows at once,
 *   as before the key existed.
 * - With reviews: the rating and the count with Google Maps' logo on top (the attribution), the cards (author, text,
 *   date, the link to each on Google Maps), the notice of how they're ordered and filtered, then the call to action.
 *   The aggregate shows only when Google returns both rating and count; the logo always.
 * - No reviews, an error or a bot: the Google panel with the profile link, beside the call to action.
 *
 * Shown as content only: no Review or AggregateRating schema (see app/otzivi/page.tsx).
 */
export function OtziviReviews({ enabled, profileUrl }: { enabled: boolean; profileUrl: string | null }) {
  const { state } = useGoogleReviews<HTMLDivElement>({ enabled });

  if (state.status === "loading") return <ReviewsSkeleton />;
  if (state.status === "none") return <ReviewsFallback profileUrl={profileUrl} />;

  const { rating, total, reviews } = state.data;
  return (
    <>
      <div className="in-agg">
        {rating != null && total != null ? (
          <>
            <b className="font-display text-[26px] leading-none font-bold">{rating.toFixed(1).replace(".", ",")}</b>
            <ReviewStars rating={rating} />
            {/* „25 отзива в Google Maps" wraps as one piece. */}
            <span className="gr-cnt">
              <span className="sa-small">{total.toLocaleString("bg-BG")} отзива в</span>
              <GoogleMapsLogo />
            </span>
          </>
        ) : (
          <GoogleMapsLogo />
        )}
      </div>

      <div className="in-revs max-sm:grid-cols-1">
        {reviews.map((r) => (
          <ReviewCard key={r.mapsUri ?? `${r.author}-${r.text.slice(0, 24)}`} review={r} />
        ))}
      </div>

      <ReviewsNotice max="пет" />

      <ReviewsCta row />
    </>
  );
}
