import type { GoogleReview } from "@/types";

/**
 * A review's author as Google's policies ask (Places API policies, „Attribute all content to the content author"): the
 * avatar, the name and the link to the author's Google Maps profile, all three when Google sends them. The photo loads
 * from Google's servers in the visitor's browser and is never copied here (no caching of Places content); without one,
 * the name's first letter stands in. `size`: "md" on /otzivi, "sm" in the country pages' narrower cards.
 */
export function ReviewAuthor({ review, size = "md" }: { review: GoogleReview; size?: "md" | "sm" }) {
  const px = size === "sm" ? 32 : 40;
  const name = review.authorUri ? (
    <a href={review.authorUri} target="_blank" rel="noopener noreferrer nofollow ugc" className="gr-auth__n">
      {review.author}
    </a>
  ) : (
    <span className="gr-auth__n">{review.author}</span>
  );
  return (
    <span className={`gr-auth gr-auth--${size}`}>
      {review.authorPhotoUri ? (
        // eslint-disable-next-line @next/next/no-img-element -- Google's photo URL as sent: the optimizer would cache Places content, which Google's terms forbid.
        <img
          className="gr-auth__ph"
          src={review.authorPhotoUri}
          width={px}
          height={px}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="gr-auth__ph gr-auth__ph--none" aria-hidden="true">
          {review.author.charAt(0).toUpperCase()}
        </span>
      )}
      {name}
    </span>
  );
}
