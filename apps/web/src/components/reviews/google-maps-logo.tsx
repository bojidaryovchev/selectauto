/**
 * Google Maps' attribution for the reviews and the rating (Places API policies, „Google Maps attribution
 * requirements"): Google's own logo files from its attribution assets, unmodified, in public/google-maps. White on the
 * night theme, dark grey (#1F1F1F) on the light one, both plain logos because the ground is plain. 18 px high (Google:
 * 16–19) with its clear space (styles/google-reviews.css). Named „Google Maps" for screen readers; the hidden one is
 * `display: none`, so it is neither read nor, being lazy, downloaded.
 */
export function GoogleMapsLogo() {
  return (
    <span className="gr-logo" translate="no">
      {/* eslint-disable-next-line @next/next/no-img-element -- Google's logo file as published: no resizing or re-encoding. */}
      <img
        className="gr-logo__d"
        src="/google-maps/GoogleMaps_Logo_White.svg"
        width={98}
        height={18}
        alt="Google Maps"
        loading="lazy"
        decoding="async"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- as above. */}
      <img
        className="gr-logo__l"
        src="/google-maps/GoogleMaps_Logo_DarkGray.svg"
        width={98}
        height={18}
        alt="Google Maps"
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
