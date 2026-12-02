import { StarIcon } from "@/components/icons";
import { bgDecimal } from "@/data/import-rates";

/** The stars of a rating: filled up to the rounded rating, the rest dim. The rating reads with a decimal comma. */
export function ReviewStars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span aria-label={`${bgDecimal(rating)} от 5`} className="in-stars">
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={i < full ? "text-tx" : undefined} />
      ))}
    </span>
  );
}
