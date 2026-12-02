import { type RefObject, useEffect, useRef, useState } from "react";
import type { GoogleReviews } from "@/types";

export type GoogleReviewsState =
  | { status: "loading" }
  | { status: "ready"; data: GoogleReviews }
  /** Nothing to show: no reviews with text, Google unavailable, a bot, or a network error. */
  | { status: "none" };

/**
 * Asks POST /api/google-reviews once for this view (app/api/google-reviews/route.ts). Google's terms forbid keeping
 * the reviews, so nothing is stored between views: every mount asks again, and the state lives only in this component.
 *
 * - `lazy`: wait until the element on `ref` is within 600 px of the screen (the country pages, where the reviews sit
 *   low), so a visitor who never scrolls there costs no Google request. Without it, ask at once (/otzivi).
 * - Pass `enabled: false` when the server has no key: then nothing is asked and the state stays `none`.
 */
export function useGoogleReviews<T extends Element>({
  enabled,
  lazy = false,
}: {
  enabled: boolean;
  lazy?: boolean;
}): { state: GoogleReviewsState; ref: RefObject<T | null> } {
  const ref = useRef<T>(null);
  const [state, setState] = useState<GoogleReviewsState>(enabled ? { status: "loading" } : { status: "none" });

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let observer: IntersectionObserver | undefined;

    const load = () => {
      fetch("/api/google-reviews", { method: "POST", cache: "no-store", signal: controller.signal })
        .then((res) => (res.ok ? (res.json() as Promise<{ data: GoogleReviews | null }>) : null))
        .then((body) => {
          const data = body?.data;
          setState(data && data.reviews.length > 0 ? { status: "ready", data } : { status: "none" });
        })
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: "none" });
        });
    };

    const el = ref.current;
    if (lazy && el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect();
            load();
          }
        },
        { rootMargin: "600px 0px" },
      );
      observer.observe(el);
    } else {
      load();
    }

    return () => {
      controller.abort();
      observer?.disconnect();
    };
  }, [enabled, lazy]);

  return { state, ref };
}
