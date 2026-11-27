"use client";

import { useEffect, useState } from "react";
import { APP_NAME } from "@/lib/constants";
import { LOGO } from "./Logo";

const DURATION_MS = 4000;

/**
 * Full-screen animated logo shown for 4 seconds on every full page load / reload.
 * Rendered on the server so there is no flash of page content; the CSS animation
 * hides it at 4s even before JavaScript runs, then React unmounts it.
 */
export function SplashScreen() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    // Count from the start of the page load (matches the CSS animation), not from hydration.
    const remaining = Math.max(0, DURATION_MS - performance.now());
    const t = setTimeout(() => {
      root.style.overflow = prev;
      setDone(true);
    }, remaining);
    return () => {
      clearTimeout(t);
      root.style.overflow = prev;
    };
  }, []);

  if (done) return null;

  return (
    <div className="splash" role="status" aria-label={`Loading ${APP_NAME}`}>
      <div className="splash-glow" />
      <div className="splash-stage">
        <div className="splash-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO.src} width={LOGO.width} height={LOGO.height} alt={APP_NAME} />
          <span className="splash-shine" style={{ WebkitMaskImage: `url(${LOGO.src})`, maskImage: `url(${LOGO.src})` }} />
        </div>
        <div className="splash-road">
          <span />
        </div>
        <p className="splash-tag">Rent · Buy · Sell</p>
      </div>
    </div>
  );
}
