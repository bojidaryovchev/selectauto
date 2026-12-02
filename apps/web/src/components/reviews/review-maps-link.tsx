import { ExternalLinkIcon } from "@/components/icons";

/**
 * The review itself on Google Maps (`googleMapsUri`). Google's policies require that every shown review can be opened
 * at its source; that page is also where a visitor reports it. Nothing when Google sends no link.
 */
export function ReviewMapsLink({ href }: { href: string | null }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="gr-src">
      {/* One flex item, so the gap sits only before the icon and the underline runs unbroken. */}
      <span>
        Вижте в <span translate="no">Google Maps</span>
      </span>
      <ExternalLinkIcon />
    </a>
  );
}
