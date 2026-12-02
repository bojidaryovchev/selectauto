import { checkBotId } from "botid/server";
import { NextResponse } from "next/server";
import { getGoogleReviews } from "@/lib/google-reviews";

/**
 * The Google reviews for the visitor's browser (components/reviews, components/hubs/hub-reviews.tsx). Google's terms
 * forbid caching Places content, so the pages can't carry the reviews in their HTML: each view asks here, and this
 * asks Google (lib/google-reviews.ts).
 *
 * Every answer is a billed Google request, so only people get one. `checkBotId()` runs first (the challenge for this
 * path is registered in src/instrumentation-client.ts) and bots, verified crawlers included, get 403 before Google is
 * called. It's a POST for the same reason as the site's other BotID routes, and a POST is never cached, by Next or by
 * the CDN; `no-store` says so to the browser too. The answer is `{ data }`: the reviews, or null when there are none to
 * show (no key, or Google unavailable).
 */
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST() {
  const { isBot } = await checkBotId();
  if (isBot) {
    return NextResponse.json({ data: null }, { status: 403, headers: NO_STORE });
  }
  const data = await getGoogleReviews();
  return NextResponse.json({ data }, { headers: NO_STORE });
}
