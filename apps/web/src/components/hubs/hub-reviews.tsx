"use client";

import { LinkButton, SectionHeading } from "@/components/common";
import { ArrowRightIcon, StarIcon } from "@/components/icons";
import { GoogleMapsLogo, ReviewAuthor, ReviewMapsLink, ReviewsNotice } from "@/components/reviews";
import { useGoogleReviews } from "@/hooks/use-google-reviews";

/**
 * Up to three real Google reviews for the country pages' and /zapitvane's social-proof block (board `im-hub-states`).
 * Google's terms forbid caching its reviews, so the HTML carries none: the browser asks POST /api/google-reviews
 * once the block is within 600 px of the screen (hooks/use-google-reviews.ts), so a visitor who never scrolls this far
 * costs no Google request. Until the reviews arrive, and when there are none (Google unavailable, a bot), nothing
 * shows, as before.
 *
 * Each card: the stars, the text cut at five lines, the author (avatar, name, profile link) and the link to the review
 * on Google Maps, where the full text is. Under the cards, Google Maps' logo and the notice of how they're ordered and
 * filtered (Google's policies). Content only: no Review/AggregateRating schema (see app/otzivi/page.tsx).
 */
export function HubReviews() {
  const { state, ref } = useGoogleReviews<HTMLDivElement>({ enabled: true, lazy: true });

  if (state.status !== "ready") return <div ref={ref} aria-hidden="true" />;

  const reviews = state.data.reviews.slice(0, 3);
  return (
    <section className="sa-band sa-band--tight sa-band--line">
      <div className="sa-wrap">
        <SectionHeading
          title="Какво казват клиентите"
          actions={
            <LinkButton href="/otzivi" variant="txt" size="md">
              Всички отзиви
              <ArrowRightIcon />
            </LinkButton>
          }
        />
        <div className="sa-grid sa-grid--3">
          {reviews.map((r) => {
            const stars = Math.max(1, Math.min(5, Math.round(r.rating)));
            return (
              <figure key={r.mapsUri ?? `${r.author}-${r.text.slice(0, 24)}`} className="im-rev">
                <p className="im-stars" aria-label={`Оценка ${r.rating} от 5`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <StarIcon key={i} className={i < stars ? undefined : "opacity-25"} />
                  ))}
                </p>
                <blockquote className="line-clamp-5 text-[15px]/relaxed text-tx2">{r.text}</blockquote>
                <figcaption className="gr-foot">
                  <ReviewAuthor review={r} size="sm" />
                  <ReviewMapsLink href={r.mapsUri} />
                </figcaption>
              </figure>
            );
          })}
        </div>
        <div className="gr-attr">
          <GoogleMapsLogo />
          <ReviewsNotice max="три" />
        </div>
      </div>
    </section>
  );
}
