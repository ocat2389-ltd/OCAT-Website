"use client";

import { useEffect, useRef } from "react";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Crisp cutout photo of the real PANGUAN penguin robot placed in its own clean
 * column beside the "Meet Panguan" heading. Smoothly fades & rises in when
 * scrolling into the section from either above or below, with zero text or
 * card overlap.
 */
export function RobotBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.style.setProperty("--rs-opacity", "1");
      node.style.setProperty("--rs-y", "0px");
      node.style.setProperty("--rs-scale", "1");
      return;
    }

    const anchor = node.closest("#robot") ?? node.parentElement ?? node;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = anchor.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Symmetrical enter (scrolling down) and exit (scrolling up / past top)
      const enterP = clamp01((vh * 0.9 - rect.top) / Math.max(120, vh * 0.5));
      const exitP = clamp01((rect.bottom - vh * 0.1) / Math.max(120, vh * 0.45));
      const vis = easeOutCubic(Math.min(enterP, exitP));

      const driftY = (1 - vis) * 24;
      const scale = 0.95 + 0.05 * vis;

      node.style.setProperty("--rs-opacity", vis.toFixed(4));
      node.style.setProperty("--rs-y", `${driftY.toFixed(2)}px`);
      node.style.setProperty("--rs-scale", scale.toFixed(4));
    };

    const schedule = () => {
      raf ||= window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={ref} className="home-robot-showcase">
      <div className="home-robot-showcase__glow" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="home-robot-showcase__img"
        src="/panguan/panguan-cutout.png"
        alt="Real PANGUAN expressive animatronic penguin robot"
        width={768}
        height={1024}
        loading="lazy"
      />
      <div className="home-robot-showcase__shadow" aria-hidden="true" />
    </div>
  );
}
