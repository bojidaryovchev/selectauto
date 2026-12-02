# Reviews · `/otzivi`

- Boards: `in-otzivi` (d, t, p: today's state, no reviews), `in-otzivi-google` (fixed: the page with Google reviews),
  `in-otzivi-flow` (phone flow: loading, the profile link, reviews, reviews without an aggregate). The design run's
  notes: `D:/design/selectauto/notes/in.md` §1, §2, follow-up 1.
- Code on main, read in full: `app/otzivi/page.tsx`, `lib/google-reviews.ts`.
- Checked before building: 18.11.2026 · Walked after building: 18.11.2026, at 1440 and 390: today's state (no Place
  ID): the Google panel beside the CTA, no profile link. The reviews and the loading state can't be produced locally;
  their markup follows `in-otzivi-google` and `in-otzivi-flow`.

## What the code does today

| # | What the code does today (file:line) | On the board | Outcome |
|---|---|---|---|
| 1 | Metadata „Отзиви — какво казват клиентите \| SelectAuto", description, share card; BreadcrumbList JSON-LD only, no Review or AggregateRating schema (page.tsx:13-49, 140-151) | `info-meta` | Kept |
| 2 | A visible breadcrumb; H1 „Отзиви" (capitals through CSS); the intro (page.tsx:154-166) | the head band | Sentence case (decision 10); the text as written |
| 3 | The reviews stream in; meanwhile four grey blocks (page.tsx:128-136, 168-172) | `in-otzivi-flow` frame 1: four placeholder blocks named „Зареждане" | As drawn. Since 2.12.2026 they load in the browser (below); the blocks show while they do, only once there is a key |
| 4 | No reviews (no key, no Place ID, or Google unavailable): „Вижте отзивите на нашите клиенти директно в Google — …" and, only with a Place ID, „Виж отзивите в Google" → the Google profile in a new tab (page.tsx:79-101) | `in-otzivi`: a panel with the Google mark beside the CTA; frame 2 with the link | Formal „Вижте отзивите в Google"; shown only with a Place ID, as today. Today's live state (REDESIGN.md point 2) |
| 5 | With reviews: the aggregate „4.8", stars and „{n} отзива в Google", only when Google returns both rating and count; review cards with author, stars (when rated) and text, and the relative time when there is one; „Отзивите се зареждат от Google профила на SelectAuto." (page.tsx:103-125, 53-77) | `in-otzivi-google`; frame 4 without the aggregate | As drawn. Decision 11: the rating with a decimal comma („4,8", also in the stars' name „4,8 от 5"). Filled stars white, the rest dim. Changed 2.12.2026 for Google's terms (below) |
| 6 | CTA „Готов ли си за своя автомобил?", „Присъедини се … Кажи ни…", „Направи запитване" (capitals through CSS) → the inquiry modal (page.tsx:175-187) | beside the Google panel without reviews; a row under them with reviews | Formal „Готови ли сте за своя автомобил?", „Присъединете се … Кажете ни…", „Направете запитване" |
| 7 | A light page ground | the night ground | The shell's (decision 4) |

## Google's terms for the reviews (2 December 2026)

Google Maps Platform's terms forbid caching Places content (EEA Terms of Service §3.3.2(b); Service Specific Terms
§15) and the Places policies require attribution (lib/google-reviews.ts has the sources). The old code kept the reviews
for a day with `"use cache"` and prerendered them, so the reviews now load in the browser: the page is static,
`OtziviReviews` (components/reviews) asks POST /api/google-reviews (BotID) as the page opens, and the server asks Google
each time. Without the Places key and the Place ID nothing is asked and the Google panel shows at once (row 4, today's
state, unchanged: the text and the markup match production, checked on a build with the Place ID only).

| # | What the code does | On the board | Outcome |
|---|---|---|---|
| 8 | The aggregate reads „4,8 ★★★★★ 25 отзива в [Google Maps logo]": the logo replaces the word „Google" and is the attribution (Google's file, white on night, dark grey on light, 18 px, with its clear space); „25 отзива в" and the logo wrap as one piece. Without an aggregate the logo stands alone on top | `in-otzivi-google` has „N отзива в Google" | Google's policies; no board yet |
| 9 | Each card: the author's avatar (or the name's first letter) and the name linked to the Google Maps profile; the text with its line breaks; Google's date, then „Вижте в Google Maps" → the review | `in-otzivi-google` has the name, stars, text and date | Google's policies; no board yet |
| 10 | „Отзивите се зареждат от Google профила на SelectAuto." gave way to the notice of order and filter: „Показани са до пет отзива от профила на SelectAuto в Google Maps, подредени от Google по уместност; отзивите само с оценка, без текст, не се показват. Google не проверява отзивите, но премахва фалшивите, когато ги открие (вижте правилата на Google за отзивите)." | `in-otzivi-google` has the old line | Google's policies (order and filter: required; verification: recommended) |
| 11 | No answer, no reviews with text, or a 403 (a bot): the Google panel with the profile link beside the CTA, as row 4 | `in-otzivi` | As drawn |

Walked on a local build with a fake key, POST /api/google-reviews answered by a mock (four reviews, none, 403) and every
other non-GET aborted, at 390 (phone emulation), 820 and 1440, night and light: one request per view; the right logo
per theme; avatars loaded, the initial without a photo; no sideways scroll. The parts are styled by hand
(styles/google-reviews.css) until `in-otzivi-google` draws them.
