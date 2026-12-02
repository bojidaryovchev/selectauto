import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import betterTailwindcss from "eslint-plugin-better-tailwindcss";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Tailwind CSS v4 linting (better-tailwindcss). The `recommended` config runs
  // stylistic rules as warnings and correctness rules (no-unknown-classes,
  // no-conflicting-classes, no-deprecated-classes) as errors. There is no
  // tailwind.config.js — v4 config lives in globals.css, so we point the plugin
  // at that CSS entry point (resolved relative to this config's cwd = apps/web).
  {
    extends: [betterTailwindcss.configs.recommended],
    settings: {
      "better-tailwindcss": {
        entryPoint: "src/app/globals.css",
      },
    },
    rules: {
      // Prettier (prettier-plugin-tailwindcss) owns class ordering; disable the
      // ESLint order rule so the two tools don't fight over the same fix.
      "better-tailwindcss/enforce-consistent-class-order": "off",
      // Prettier already controls line width; this rule only reflows class
      // strings onto multiple lines and conflicts with Prettier's formatting.
      "better-tailwindcss/enforce-consistent-line-wrapping": "off",
      // These are our own project-global classes, not Tailwind utilities:
      //   sa-*                 — the design's component classes (src/styles/kit.css) and Swiper hooks
      //   cd-*, hm-*, im-*, in-*, ac-*, bo-*, ab-* — a screen's own classes, ported from its boards (the admin's
      //                          bo-* are the boards' ad-*: ad blockers hide .ad-* elements, see styles/admin.css)
      //                          (src/styles/car-page.css, hub-page.css, import-page.css, the info-*.css pages,
      //                          account.css, inquiry.css, admin.css)
      //   gr-*                 — Google's attribution on the reviews (src/styles/google-reviews.css, by hand)
      //   num, mute            — the kit's table cell modifiers (.sa-tbl .num, .sa-tbl .mute)
      //   is-*, has-*          — the kit's state modifiers (is-on, is-neg, has-end …) and the
      //                          scroll-reveal toggle (globals.css .sa-reveal.is-visible)
      //   animate-ripple-effect — custom keyframe utility (globals.css)
      //   calc-range            — financing-calculator range slider (globals.css)
      // Whitelist them so the rule still catches genuine typos elsewhere.
      "better-tailwindcss/no-unknown-classes": ["error", { ignore: ["^sa-", "^cd-", "^hm-", "^im-", "^in-", "^ac-", "^bo-", "^ab-", "^gr-", "^num$", "^mute$", "^is-", "^has-", "^animate-", "^calc-"] }],
      // Convert arbitrary pixel values to the spacing scale where an exact scale
      // step exists: min-h-[34px] -> min-h-8.5, px-[16px] -> px-4, etc.
      // Requires the <html> root font size (16px) to map px -> rem scale steps.
      "better-tailwindcss/enforce-canonical-classes": ["warn", { rootFontSize: 16 }],
    },
  },

  // The e-mails compile with react-email's own Tailwind (src/emails/theme.ts), not the site's, so their classes are
  // checked against that (src/emails/tailwind.css). No rootFontSize here: px must stay px in an e-mail (several mail
  // clients ignore rem), so the fix must never turn px-[18px] into px-4.5. The options objects replace the ones above.
  {
    files: ["src/emails/**/*.{ts,tsx}"],
    settings: {
      "better-tailwindcss": {
        entryPoint: "src/emails/tailwind.css",
      },
    },
    rules: {
      "better-tailwindcss/no-unknown-classes": ["error", { ignore: [] }],
      "better-tailwindcss/enforce-canonical-classes": ["warn", {}],
    },
  },

  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
