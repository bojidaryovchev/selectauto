/**
 * Google's reviews follow Google Maps Platform's terms (lib/google-reviews.ts has the why):
 *
 * - the parser keeps the original text, drops reviews with nothing to read, and lets only https links through;
 * - nothing caches Places content: lib/google-reviews.ts has no `"use cache"` and asks Google with `no-store`, and only
 *   the POST route calls it, so no page can render the reviews into its HTML or Next's cache;
 * - every API route that calls `checkBotId()` is in the client's BotID `protect` list with its method. A route missing
 *   from the list answers `isBot: true` to everyone (Vercel's docs), which here would hide the reviews from all visitors
 *   and turn the lead forms away;
 * - the Google Maps logos are Google's files, byte for byte (Google: „Don't modify the logo in any way").
 *
 * Run with `pnpm --filter @selectauto/web test`.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, test } from "node:test";

const ROOT = join(import.meta.dirname, "..");
const SRC = join(ROOT, "src");

// A computed specifier: Node strips the types when it loads the file, and TypeScript doesn't ask for `.ts` imports.
const { parseGoogleReviews } = await import(new URL("../src/lib/google-reviews-parse.ts", import.meta.url).href);

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const review = (over: Record<string, unknown> = {}) => ({
  rating: 5,
  text: { text: "Translated", languageCode: "bg" },
  originalText: { text: "Оригинал", languageCode: "bg" },
  relativePublishTimeDescription: "преди месец",
  authorAttribution: {
    displayName: "Иван Петров",
    uri: "https://www.google.com/maps/contrib/1",
    photoUri: "https://lh3.googleusercontent.com/a/photo",
  },
  googleMapsUri: "https://www.google.com/maps/reviews/data=1",
  ...over,
});

describe("parseGoogleReviews", () => {
  test("keeps the rating, the true total and each review's attribution", () => {
    const out = parseGoogleReviews({ rating: 4.8, userRatingCount: 25, reviews: [review()] });
    assert.deepEqual(out, {
      rating: 4.8,
      total: 25,
      reviews: [
        {
          author: "Иван Петров",
          authorUri: "https://www.google.com/maps/contrib/1",
          authorPhotoUri: "https://lh3.googleusercontent.com/a/photo",
          rating: 5,
          text: "Оригинал",
          relativeTime: "преди месец",
          mapsUri: "https://www.google.com/maps/reviews/data=1",
        },
      ],
    });
  });

  test("shows the original text, and the translation only when there is no original", () => {
    const [r] = parseGoogleReviews({ reviews: [review({ originalText: undefined })] }).reviews;
    assert.equal(r.text, "Translated");
  });

  test("leaves out reviews without text or without an author", () => {
    const out = parseGoogleReviews({
      reviews: [
        review({ text: undefined, originalText: { text: "  " } }),
        review({ authorAttribution: { displayName: "" } }),
        review({ originalText: { text: "Остава" } }),
      ],
    });
    assert.deepEqual(
      out.reviews.map((r: { text: string }) => r.text),
      ["Остава"],
    );
  });

  test("lets only https links and photos through", () => {
    const [r] = parseGoogleReviews({
      reviews: [
        review({
          authorAttribution: { displayName: "А", uri: "javascript:alert(1)", photoUri: "http://example.com/p.jpg" },
          googleMapsUri: "not a url",
        }),
      ],
    }).reviews;
    assert.equal(r.authorUri, null);
    assert.equal(r.authorPhotoUri, null);
    assert.equal(r.mapsUri, null);
  });

  test("a rating outside 1–5 reads as none; missing aggregates are null; junk gives no reviews", () => {
    assert.equal(parseGoogleReviews({ reviews: [review({ rating: 9 })] }).reviews[0].rating, 0);
    assert.deepEqual(parseGoogleReviews({}), { rating: null, total: null, reviews: [] });
    assert.deepEqual(parseGoogleReviews(null), { rating: null, total: null, reviews: [] });
    assert.deepEqual(parseGoogleReviews({ reviews: "x" }).reviews, []);
  });
});

describe("no Places content is cached", () => {
  const lib = readFileSync(join(SRC, "lib/google-reviews.ts"), "utf8");

  test("lib/google-reviews.ts asks Google every time", () => {
    assert.doesNotMatch(lib, /^\s*["']use cache/m, "no \"use cache\" directive");
    assert.doesNotMatch(lib, /cacheLife|cacheTag|unstable_cache/, "no Next cache API");
    assert.match(lib, /cache:\s*"no-store"/, "the fetch is no-store");
  });

  test("only the POST route calls getGoogleReviews()", () => {
    const callers = filesUnder(SRC)
      .filter((f) => /getGoogleReviews\s*\(/.test(readFileSync(f, "utf8")))
      .map((f) => relative(SRC, f).split(sep).join("/"))
      .sort();
    assert.deepEqual(callers, ["app/api/google-reviews/route.ts", "lib/google-reviews.ts"]);
    const route = readFileSync(join(SRC, "app/api/google-reviews/route.ts"), "utf8");
    assert.match(route, /export async function POST\(/);
    assert.doesNotMatch(route, /export (async )?function GET\(/, "no GET: a GET route handler can be prerendered");
  });
});

describe("BotID", () => {
  const client = readFileSync(join(SRC, "instrumentation-client.ts"), "utf8");
  const protectedRoutes = new Set(
    [...client.matchAll(/\{\s*path:\s*"([^"]+)",\s*method:\s*"([A-Z]+)"\s*\}/g)].map(([, path, method]) => `${method} ${path}`),
  );

  test("every route that calls checkBotId() is protected on the client, with its method", () => {
    const apiDir = join(SRC, "app/api");
    const checked = filesUnder(apiDir)
      .filter((f) => f.endsWith(`${sep}route.ts`) && readFileSync(f, "utf8").includes("checkBotId("))
      .flatMap((f) => {
        const path = `/api/${relative(apiDir, f).split(sep).slice(0, -1).join("/")}`;
        const methods = [...readFileSync(f, "utf8").matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)\(/g)];
        return methods.map(([, method]) => `${method} ${path}`);
      });
    assert.ok(checked.includes("POST /api/google-reviews"), "the reviews route is among them");
    for (const route of checked) assert.ok(protectedRoutes.has(route), `${route} is in initBotId's protect list`);
  });
});

describe("the Google Maps logos", () => {
  // SHA-256 of the files in Google's attribution assets (developers.google.com/static/maps/documentation/images/
  // Google_Maps_Attribution_Assets.zip, downloaded 2.12.2026).
  const GOOGLE_FILES: Record<string, string> = {
    "GoogleMaps_Logo_White.svg": "727012e157bc115222e717325d3fb70a3cd1e6ba2407cd320e489285543503ec",
    "GoogleMaps_Logo_DarkGray.svg": "62c52df68d8f450c860d5d65068fc96d63c2dfaec849b91ac64b3256a898936e",
  };

  test("are Google's files, unmodified, and the component uses both", () => {
    for (const [name, sha] of Object.entries(GOOGLE_FILES)) {
      const bytes = readFileSync(join(ROOT, "public/google-maps", name));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), sha, `public/google-maps/${name}`);
    }
    const logo = readFileSync(join(SRC, "components/reviews/google-maps-logo.tsx"), "utf8");
    for (const name of Object.keys(GOOGLE_FILES)) assert.ok(logo.includes(`/google-maps/${name}`), name);
    assert.match(logo, /alt="Google Maps"/);
  });
});
