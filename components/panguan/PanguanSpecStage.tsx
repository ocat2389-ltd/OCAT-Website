"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Callout = {
  id: string;
  pair: number;
  side: "left" | "right";
  title: string;
  subtitle?: string;
  /** Target dot on the robot inside the 1120x720 stage */
  anchor: [number, number];
  /** Elbow point where the horizontal leader bends toward the anchor */
  elbow: [number, number];
  /** End of the horizontal leader next to the text label */
  labelEnd: [number, number];
};

const TOTAL_PAIRS = 4;

const callouts: Callout[] = [
  {
    id: "head",
    pair: 1,
    side: "left",
    title: "Head (2-DOF)",
    subtitle: "Nod & shake",
    anchor: [509, 109],
    elbow: [388, 92],
    labelEnd: [232, 92],
  },
  {
    id: "wings",
    pair: 1,
    side: "right",
    title: "Wings (2-DOF)",
    subtitle: "Articulated",
    anchor: [646, 278],
    elbow: [750, 210],
    labelEnd: [888, 210],
  },
  {
    id: "eyes",
    pair: 2,
    side: "left",
    title: "Blinking Eyes",
    subtitle: "Mechanical close",
    anchor: [563, 146],
    elbow: [396, 206],
    labelEnd: [232, 206],
  },
  {
    id: "ai",
    pair: 2,
    side: "right",
    title: "On-Device AI",
    subtitle: "Edge intelligence",
    anchor: [585, 387],
    elbow: [750, 356],
    labelEnd: [888, 356],
  },
  {
    id: "audio",
    pair: 3,
    side: "left",
    title: "Mic & Speaker",
    subtitle: "Acoustic input",
    anchor: [509, 211],
    elbow: [376, 336],
    labelEnd: [232, 336],
  },
  {
    id: "gait",
    pair: 3,
    side: "right",
    title: "Hip Waddle Gait",
    subtitle: "Biomimetic stride",
    anchor: [636, 515],
    elbow: [750, 496],
    labelEnd: [888, 496],
  },
  {
    id: "camera",
    pair: 4,
    side: "left",
    title: "Chest Camera",
    subtitle: "Concealed",
    anchor: [499, 278],
    elbow: [366, 466],
    labelEnd: [232, 466],
  },
  {
    id: "wheelbase",
    pair: 4,
    side: "right",
    title: "Wheelbase",
    subtitle: "Concealed drive",
    anchor: [570, 630],
    elbow: [720, 628],
    labelEnd: [888, 628],
  },
];

const bottomSpecs = [
  "~500 mm Height",
  "~8–12 kg Weight",
  "Auto Mode (Acoustic)",
  "PS4 Controller & Emotes",
];

export function PanguanSpecStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [revealedPairs, setRevealedPairs] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealedPairs(TOTAL_PAIRS);
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track) {
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = (-rect.top + window.innerHeight * 0.12) / scrollable;
      const progress = Math.max(0, Math.min(1, raw));
      const pairs = Math.max(1, Math.min(TOTAL_PAIRS, Math.floor(progress * TOTAL_PAIRS) + 1));
      setRevealedPairs(pairs);
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="panguan-spec-track" ref={trackRef}>
      <div className="panguan-spec-sticky">
        <header className="panguan-specs-intro">
          <p className="home-label">Specifications</p>
          <h2 className="home-title-lg">
            Built to feel alive. <span>Scroll to explore.</span>
          </h2>
        </header>

        <div className="panguan-spec-stage">
          <div className="panguan-spec-stage__halo" aria-hidden="true" />

          <div className="panguan-spec-stage__robot">
            <Image
              src="/panguan/panguan-cutout.png"
              alt="PANGUAN expressive animatronic robot hardware overview"
              width={768}
              height={1024}
              sizes="(max-width: 860px) 320px, 520px"
            />
            <div className="panguan-spec-stage__shadow" aria-hidden="true" />
          </div>

          <svg
            className="panguan-spec-svg"
            viewBox="0 0 1120 720"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {callouts.map((item) => {
              const isVisible = item.pair <= revealedPairs;
              const isActive = hoveredId === item.id;
              const points = `${item.anchor[0]},${item.anchor[1]} ${item.elbow[0]},${item.elbow[1]} ${item.labelEnd[0]},${item.labelEnd[1]}`;

              return (
                <g
                  key={item.id}
                  className={[
                    "panguan-callout-svg",
                    isVisible ? "is-visible" : "",
                    isActive ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <polyline
                    className="panguan-callout-line"
                    points={points}
                    pathLength={1}
                  />
                  <circle
                    className="panguan-callout-pulse"
                    cx={item.anchor[0]}
                    cy={item.anchor[1]}
                    r="10"
                  />
                  <circle
                    className="panguan-callout-dot"
                    cx={item.anchor[0]}
                    cy={item.anchor[1]}
                    r="4.5"
                  />
                </g>
              );
            })}
          </svg>

          <ul className="panguan-callout-labels" aria-label="PANGUAN hardware specifications">
            {callouts.map((item) => {
              const isVisible = item.pair <= revealedPairs;
              const isActive = hoveredId === item.id;
              const topPct = (item.labelEnd[1] / 720) * 100;

              return (
                <li
                  key={item.id}
                  className={[
                    "panguan-callout-label",
                    `panguan-callout-label--${item.side}`,
                    isVisible ? "is-visible" : "",
                    isActive ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ top: `${topPct}%` }}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <span className="panguan-callout-label__title">{item.title}</span>
                  {item.subtitle ? (
                    <span className="panguan-callout-label__sub">{item.subtitle}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        <ul
          className={[
            "panguan-spec-strip",
            revealedPairs >= TOTAL_PAIRS ? "is-visible" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-label="Key physical and control specs"
        >
          {bottomSpecs.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
