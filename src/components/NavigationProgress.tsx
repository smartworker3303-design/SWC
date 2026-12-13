"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Shows an immediate subtle gold progress bar across the top of the screen
 * whenever an internal link is clicked, clearing automatically once the URL changes.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const currentUrl = query ? `${pathname}?${query}` : pathname;
  const [pendingFromUrl, setPendingFromUrl] = useState<string | null>(null);

  const isNavigating = pendingFromUrl !== null && pendingFromUrl === currentUrl;

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      const targetAttr = anchor.getAttribute("target");
      if (!href || targetAttr === "_blank" || !href.startsWith("/")) return;

      const browserUrl = window.location.pathname + window.location.search;
      if (href !== browserUrl) {
        setPendingFromUrl(browserUrl);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  if (!isNavigating) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-0.5 z-[120] bg-gold-500/20 overflow-hidden pointer-events-none"
    >
      <div className="h-full w-1/2 bg-gradient-to-r from-gold-600 via-gold-300 to-gold-500 animate-[skeleton-shimmer_0.9s_ease-in-out_infinite]" />
    </div>
  );
}
