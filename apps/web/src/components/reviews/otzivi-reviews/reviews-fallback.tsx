import { GoogleIcon } from "@/components/icons";
import { ReviewsCta } from "./reviews-cta";

/** No reviews to show (no key yet, or Google unavailable): the Google panel, with the profile link when there is a
 *  Place ID, beside the call to action. */
export function ReviewsFallback({ profileUrl }: { profileUrl: string | null }) {
  return (
    <div className="in-rv">
      <div className="sa-pnl in-gfb">
        <span className="in-gfb__ic">
          <GoogleIcon />
        </span>
        <p>Вижте отзивите на нашите клиенти директно в Google — реални мнения за процеса на внос със SelectAuto.</p>
        {profileUrl ? (
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="sa-btn sa-btn--sec">
            Вижте отзивите в Google
          </a>
        ) : null}
      </div>
      <ReviewsCta />
    </div>
  );
}
