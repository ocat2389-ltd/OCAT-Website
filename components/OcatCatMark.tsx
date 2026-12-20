"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface OcatCatMarkProps {
  className?: string;
  /** Increment to trigger a happy-squint cycle (ignored while one is already playing). */
  playKey?: number;
  /** Optional delay (ms) after mount to play a single happy-squint cycle automatically. */
  autoPlayDelay?: number;
  /** Accessible title; omit when decorative (aria-hidden). */
  title?: string;
}

const HEAD_PATH =
  "M 82 832 L 542 832 Q 596 832 610 780 L 704 426 Q 716 382 696 340 L 630 220 Q 592 164 544 214 L 448 332 Q 418 364 388 326 L 326 218 Q 288 164 242 216 L 148 340 Q 124 374 114 424 L 28 778 Q 16 832 82 832 Z";

const HALO_PATH = "M 326 140 A 396 396 0 1 1 670 821";

// Timing (ms) for one complete smooth squint-and-return cycle
const SQUINT_IN_MS = 380;
const HOLD_MS = 320;
const SQUINT_OUT_MS = 420;
const TOTAL_MS = SQUINT_IN_MS + HOLD_MS + SQUINT_OUT_MS;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBackSoft(t: number): number {
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

interface EyeShape {
  d: string;
  strokeWidth: number;
}

/**
 * Computes a single quadratic Bézier eye path for progress p in [0, 1].
 * - p = 0: vertical pill eye
 * - p = 0.34: soft midpoint squish (symmetrical transition)
 * - p = 1: happy upward squint arc (⌒)
 */
function computeEye(cx: number, p: number): EyeShape {
  const split = 0.34;
  if (p <= split) {
    const u = easeInOutCubic(p / split);
    const y1 = lerp(486, 505, u);
    const y2 = lerp(536, 505, u);
    const cy = lerp(511, 505, u);
    const strokeWidth = lerp(56, 44, u);
    return {
      d: `M ${cx.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${cx.toFixed(1)} ${y2.toFixed(1)}`,
      strokeWidth,
    };
  }

  const rawV = (p - split) / (1 - split);
  const v = Math.max(0, Math.min(1.06, easeOutBackSoft(Math.min(1, rawV))));
  const halfSpan = lerp(0, 54, v);
  const tipY = lerp(505, 516, v);
  const ctrlY = lerp(505, 434, v);
  const strokeWidth = lerp(44, 38, Math.min(1, rawV));

  const x1 = cx - halfSpan;
  const x2 = cx + halfSpan;
  return {
    d: `M ${x1.toFixed(1)} ${tipY.toFixed(1)} Q ${cx.toFixed(1)} ${ctrlY.toFixed(1)} ${x2.toFixed(1)} ${tipY.toFixed(1)}`,
    strokeWidth,
  };
}

export function OcatCatMark({
  className,
  playKey = 0,
  autoPlayDelay,
  title,
}: OcatCatMarkProps) {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number>(0);
  const playingRef = useRef(false);
  const lastPlayKeyRef = useRef(playKey);

  const runCycle = useCallback(() => {
    if (playingRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    playingRef.current = true;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;

      if (elapsed < SQUINT_IN_MS) {
        const t = easeInOutCubic(elapsed / SQUINT_IN_MS);
        setProgress(t);
        rafRef.current = requestAnimationFrame(tick);
      } else if (elapsed < SQUINT_IN_MS + HOLD_MS) {
        setProgress(1);
        rafRef.current = requestAnimationFrame(tick);
      } else if (elapsed < TOTAL_MS) {
        const outT = (elapsed - SQUINT_IN_MS - HOLD_MS) / SQUINT_OUT_MS;
        setProgress(1 - easeInOutCubic(outT));
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setProgress(0);
        playingRef.current = false;
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (autoPlayDelay === undefined) return;
    const timer = window.setTimeout(runCycle, autoPlayDelay);
    return () => window.clearTimeout(timer);
  }, [autoPlayDelay, runCycle]);

  useEffect(() => {
    if (playKey !== lastPlayKeyRef.current) {
      lastPlayKeyRef.current = playKey;
      if (playKey > 0) {
        runCycle();
      }
    }
  }, [playKey, runCycle]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      playingRef.current = false;
    };
  }, []);

  const leftEye = computeEye(308, progress);
  const rightEye = computeEye(554, progress);

  // Subtle happy lift + tiny playful tilt synchronized with the squint
  const headLiftY = -20 * progress;
  const headTiltDeg = -2.2 * progress;
  const headScaleX = 1 + 0.014 * progress;
  const headScaleY = 1 - 0.012 * progress;

  return (
    <svg
      className={className}
      viewBox="-10 -36 1054 912"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
    >
      <path
        d={HALO_PATH}
        stroke="currentColor"
        strokeWidth={56}
        strokeLinecap="round"
        fill="none"
      />
      <g
        transform={`translate(370, 520) translate(0, ${headLiftY.toFixed(2)}) rotate(${headTiltDeg.toFixed(2)}) scale(${headScaleX.toFixed(4)}, ${headScaleY.toFixed(4)}) translate(-370, -520)`}
      >
        <path
          d={HEAD_PATH}
          stroke="currentColor"
          strokeWidth={54}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={leftEye.d}
          stroke="currentColor"
          strokeWidth={leftEye.strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={rightEye.d}
          stroke="currentColor"
          strokeWidth={rightEye.strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
