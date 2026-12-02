import type { GoogleReview } from "@/types";
import { ReviewAuthor } from "../review-author";
import { ReviewMapsLink } from "../review-maps-link";
import { ReviewStars } from "./review-stars";

/** One review on /otzivi: the author with the stars beside, the text as written, then Google's date and the link to the
 *  review on Google Maps. */
export function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <figure className="sa-pnl in-rev">
      <div className="in-rev__h">
        <figcaption className="min-w-0">
          <ReviewAuthor review={review} />
        </figcaption>
        {review.rating > 0 ? <ReviewStars rating={review.rating} /> : null}
      </div>
      <blockquote className="type-body whitespace-pre-line text-tx2">{review.text}</blockquote>
      <div className="gr-foot">
        {review.relativeTime ? <p className="sa-small">{review.relativeTime}</p> : null}
        <ReviewMapsLink href={review.mapsUri} />
      </div>
    </figure>
  );
}
