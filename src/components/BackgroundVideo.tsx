"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Renders the static luxury watch backdrop immediately and defers loading the
 * 18 MB ambient background video until the page is idle on desktop connections,
 * preventing it from competing with route transitions and catalog data fetches.
 */
export default function BackgroundVideo() {
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;

    const isSlowOrSaveData =
      Boolean(connection?.saveData) ||
      connection?.effectiveType === "slow-2g" ||
      connection?.effectiveType === "2g" ||
      connection?.effectiveType === "3g";

    // Only load heavy ambient video on desktop screens with normal connections after initial load
    if (window.innerWidth < 768 || isSlowOrSaveData) return;

    const timer = window.setTimeout(() => {
      setShouldLoadVideo(true);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none" aria-hidden="true">
        <Image
          src="/images/hero_luxury_watch.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {shouldLoadVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          poster="/images/hero_luxury_watch.png"
          className="fixed inset-0 w-full h-full object-cover z-0 opacity-40 pointer-events-none"
        >
          <source src="/videos/watch-bg.mp4" type="video/mp4" />
        </video>
      )}
    </>
  );
}
