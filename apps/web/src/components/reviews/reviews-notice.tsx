/** Google's review policy in Bulgarian (support.google.com, „Правила на Карти за съдържанието, генерирано от потребителите"). */
const GOOGLE_REVIEW_POLICY = "https://support.google.com/contributionpolicy/answer/7422880?hl=bg";

/**
 * The notices Google's policies ask for under shown reviews (Places API policies, „Reviews"): how they are ordered and
 * filtered (required), and that Google doesn't verify reviews but removes fake ones (recommended). `max` is how many
 * the section shows at most: five on /otzivi (the API's cap), three on the country pages.
 */
export function ReviewsNotice({ max }: { max: "пет" | "три" }) {
  return (
    <p className="gr-note">
      Показани са до {max} отзива от профила на SelectAuto в <span translate="no">Google Maps</span>, подредени от
      Google по уместност; отзивите само с оценка, без текст, не се показват. Google не проверява отзивите, но премахва
      фалшивите, когато ги открие (вижте{" "}
      <a href={GOOGLE_REVIEW_POLICY} target="_blank" rel="noopener noreferrer">
        правилата на Google за отзивите
      </a>
      ).
    </p>
  );
}
