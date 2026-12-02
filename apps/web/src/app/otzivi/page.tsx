import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/layout";
import { OtziviReviews } from "@/components/reviews";
import { SITE_URL } from "@/constants";
import { googleProfileUrl, googleReviewsEnabled } from "@/lib/google-reviews";
import { buildBreadcrumbJsonLd } from "@/lib/site-jsonld";
import { buildSocialMeta } from "@/lib/social-meta";

/**
 * /otzivi — customer reviews (docs/12-web-seo-strategy.md §4.2): the business's real Google reviews, with the
 * attribution Google's policies require.
 *
 * ⚠️ NO Review/AggregateRating JSON-LD. Per Google's (Dec 2025) self-serving policy,
 * a business marking up its OWN Google reviews (LocalBusiness/Organization) is
 * ineligible for star rich results and risks a manual action. So we display the
 * reviews and the rating as plain content, and emit only BreadcrumbList schema. The
 * site-wide AutoDealer node (layout) stays clean of aggregateRating for the same
 * reason. Sources: Google Search Central review-snippet docs; BrightLocal.
 *
 * Static. Google's terms forbid caching Places content, so the reviews are not in this page's HTML: the browser asks for
 * them as the page opens (components/reviews/otzivi-reviews; lib/google-reviews.ts has the why and the cost). Until
 * GOOGLE_PLACES_API_KEY and GOOGLE_PLACES_ID are both set nothing is asked, and the page shows the Google panel, with
 * the profile link once there is a Place ID. Both are read at build time, so a change needs a new deployment.
 *
 * Look: boards `in-otzivi` (today's fallback), `in-otzivi-google` (with reviews) and `in-otzivi-flow` (loading, the
 * profile link, no aggregate); classes in styles/info-otzivi.css under the page's root class `.in-otzivi-pg`, and the
 * Google attribution's in styles/google-reviews.css; parity check docs/design/parity/otzivi.md.
 */

const PATH = "/otzivi";
const CANONICAL = `${SITE_URL}${PATH}`;

export const metadata: Metadata = {
  title: "Отзиви — какво казват клиентите | SelectAuto",
  description:
    "Реални отзиви от клиенти на SelectAuto за внос на автомобили от Корея, САЩ и Канада — прозрачност, коректност и съдействие през целия процес до регистрация в КАТ.",
  alternates: { canonical: CANONICAL },
  ...buildSocialMeta({
    title: "Отзиви за SelectAuto",
    description: "Какво казват клиентите за внос на автомобили със SelectAuto.",
    path: PATH,
  }),
};

export default function ReviewsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Начало", url: "/" },
    { name: "Отзиви", url: PATH },
  ]);

  return (
    <>
      <SiteHeader />
      <main className="in-otzivi-pg flex-1 pt-(--header-h)">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

        <section className="in-head">
          <div className="sa-wrap in-head__in">
            <nav className="sa-crumbs" aria-label="Пътечка">
              <Link href="/">Начало</Link>
              <i aria-hidden="true">/</i>
              <span aria-current="page">Отзиви</span>
            </nav>
            <h1 className="type-h1">Отзиви</h1>
            <p className="sa-lead max-w-[72ch]">
              Какво казват клиентите на SelectAuto за внос на автомобили от Корея, САЩ и Канада. Реални мнения за
              прозрачността, коректността и съдействието през целия процес — от избора до регистрацията в КАТ.
            </p>
          </div>
        </section>

        <section className="sa-band">
          <div className="sa-wrap">
            <OtziviReviews enabled={googleReviewsEnabled()} profileUrl={googleProfileUrl()} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
