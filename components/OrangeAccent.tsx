"use client";

import { useEffect, useId, useRef } from "react";

export type OrangeAccentVariant =
  | "top-right-arc"
  | "left-bloom"
  | "right-ring"
  | "bottom-left-arc";

interface OrangeAccentProps {
  variant: OrangeAccentVariant;
  /** Keep fully revealed immediately when above the fold (e.g. /panguan hero). */
  immediate?: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutBackSoft(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function applyProgress(node: HTMLDivElement, rawP: number) {
  const p = clamp01(rawP);

  // 1. Ambient orb blooms gradually across 0.0 -> 0.95
  const orbT = easeOutCubic(clamp01(p / 0.95));
  const orbScale = 0.72 + 0.28 * orbT;

  // 2. Primary hairline SVG arc draws smoothly stroke-by-stroke across 0.02 -> 0.94
  const arcT = easeInOutSine(clamp01((p - 0.02) / 0.92));
  const arcOffset = 1 - arcT;
  const arcOpacity = 0.85 * clamp01(p / 0.16);

  // 3. Secondary soft dashed hairline fades in across 0.24 -> 0.95
  const softOpacity = 0.2 * clamp01((p - 0.24) / 0.71);

  // 4. Start small dot pops near 0.06 -> 0.28; end dot & ring pop as arc finishes (0.76 -> 1.0)
  const dotSmT = easeOutBackSoft(clamp01((p - 0.06) / 0.22));
  const dotT = easeOutBackSoft(clamp01((p - 0.76) / 0.24));

  // 5. Smooth vertical glide (~28px) + gentle rotation (~12deg)
  const driftT = easeOutCubic(p);
  const driftY = (1 - driftT) * 28;
  const driftRot = (1 - driftT) * -12;

  node.style.setProperty("--oa-orb-opacity", orbT.toFixed(3));
  node.style.setProperty("--oa-orb-scale", orbScale.toFixed(4));
  node.style.setProperty("--oa-arc-offset", arcOffset.toFixed(4));
  node.style.setProperty("--oa-arc-opacity", arcOpacity.toFixed(3));
  node.style.setProperty("--oa-soft-opacity", softOpacity.toFixed(3));
  node.style.setProperty("--oa-dot-scale", dotT.toFixed(4));
  node.style.setProperty("--oa-dot-opacity", (0.56 * clamp01((p - 0.74) / 0.14)).toFixed(3));
  node.style.setProperty("--oa-dot-sm-scale", dotSmT.toFixed(4));
  node.style.setProperty("--oa-dot-sm-opacity", (0.28 * clamp01((p - 0.05) / 0.14)).toFixed(3));
  node.style.setProperty("--oa-ring-opacity", (0.28 * clamp01((p - 0.74) / 0.16)).toFixed(3));
  node.style.setProperty("--oa-drift-y", `${driftY.toFixed(2)}px`);
  node.style.setProperty("--oa-drift-rot", `${driftRot.toFixed(2)}deg`);
}

/**
 * Scroll-scrubbed warm-orange ambient orb + delicate faded hairline SVG arc/dot.
 * Starts from 0% once the section is well inside the viewport (top ~60% down)
 * and reaches 100% fully drawn right as the section's center aligns with the
 * center of the screen, rewinding smoothly when scrolling back up.
 */
export function OrangeAccent({ variant, immediate = false }: OrangeAccentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const gradId = useId();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyProgress(node, 1);
      return;
    }

    const anchor = node.parentElement ?? node;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = anchor.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Start at 0% when the section's top reaches 60% down the viewport;
      // finish at 100% when the section's visual center reaches screen center (50% vh).
      const visualHalf = Math.min(rect.height * 0.5, vh * 0.45);
      const startTop = vh * 0.6;
      const endTop = vh * 0.5 - visualHalf;

      const p = (startTop - rect.top) / Math.max(120, startTop - endTop);
      applyProgress(node, p);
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
  }, [immediate]);

  return (
    <div ref={ref} className={`orange-accent orange-accent--${variant}`} aria-hidden="true">
      <div className="orange-accent__orb" />

      {variant === "top-right-arc" && (
        <svg className="orange-accent__svg" viewBox="0 0 360 360" fill="none">
          <defs>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="80" y1="48" x2="308" y2="236">
              <stop offset="0%" stopColor="#ff751f" stopOpacity="0" />
              <stop offset="48%" stopColor="#ff751f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff751f" stopOpacity="0.44" />
            </linearGradient>
          </defs>
          <path
            className="orange-accent__arc"
            d="M 80 48 A 152 152 0 0 1 308 236"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
          />
          <path
            className="orange-accent__arc orange-accent__arc--soft"
            d="M 118 86 A 114 114 0 0 1 278 218"
            stroke={`url(#${gradId})`}
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeDasharray="6 11"
            pathLength={1}
          />
          <circle className="orange-accent__dot" cx="308" cy="236" r="5.5" fill="currentColor" />
          <circle
            className="orange-accent__dot orange-accent__dot--sm"
            cx="80"
            cy="48"
            r="3.2"
            fill="currentColor"
          />
        </svg>
      )}

      {variant === "left-bloom" && (
        <svg className="orange-accent__svg" viewBox="0 0 320 320" fill="none">
          <defs>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="48" y1="252" x2="186" y2="38">
              <stop offset="0%" stopColor="#ff751f" stopOpacity="0" />
              <stop offset="48%" stopColor="#ff751f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff751f" stopOpacity="0.44" />
            </linearGradient>
          </defs>
          <path
            className="orange-accent__arc"
            d="M 48 252 A 136 136 0 0 1 186 38"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
          />
          <circle className="orange-accent__dot" cx="186" cy="38" r="5.2" fill="currentColor" />
          <circle
            className="orange-accent__ring"
            cx="76"
            cy="230"
            r="14"
            stroke="currentColor"
            strokeWidth="1.35"
          />
        </svg>
      )}

      {variant === "right-ring" && (
        <svg className="orange-accent__svg" viewBox="0 0 340 340" fill="none">
          <defs>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="80" y1="280" x2="148" y2="36">
              <stop offset="0%" stopColor="#ff751f" stopOpacity="0" />
              <stop offset="48%" stopColor="#ff751f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff751f" stopOpacity="0.44" />
            </linearGradient>
          </defs>
          <path
            className="orange-accent__arc"
            d="M 148 36 A 138 138 0 1 1 80 280"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
          />
          <circle className="orange-accent__dot" cx="148" cy="36" r="5.2" fill="currentColor" />
          <circle
            className="orange-accent__dot orange-accent__dot--sm"
            cx="80"
            cy="280"
            r="3.2"
            fill="currentColor"
          />
        </svg>
      )}

      {variant === "bottom-left-arc" && (
        <svg className="orange-accent__svg" viewBox="0 0 340 300" fill="none">
          <defs>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="42" y1="70" x2="268" y2="238">
              <stop offset="0%" stopColor="#ff751f" stopOpacity="0" />
              <stop offset="48%" stopColor="#ff751f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff751f" stopOpacity="0.44" />
            </linearGradient>
          </defs>
          <path
            className="orange-accent__arc"
            d="M 42 70 A 140 140 0 0 0 268 238"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
          />
          <circle className="orange-accent__dot" cx="268" cy="238" r="5.5" fill="currentColor" />
          <circle
            className="orange-accent__ring"
            cx="94"
            cy="196"
            r="13"
            stroke="currentColor"
            strokeWidth="1.35"
          />
        </svg>
      )}
    </div>
  );
}
