"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type StageMode = "specs" | "auto" | "ps4";
type RobotPose = "idle" | "nod" | "flap";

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

const modeTabs: { id: StageMode; label: string }[] = [
  { id: "specs", label: "Specs" },
  { id: "auto", label: "Auto Mode" },
  { id: "ps4", label: "PS4 Control" },
];

export function PanguanSpecStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const [revealedPairs, setRevealedPairs] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mode, setMode] = useState<StageMode>("specs");
  const [pose, setPose] = useState<RobotPose>("idle");
  const [speechVisible, setSpeechVisible] = useState(false);
  const [crossPressed, setCrossPressed] = useState(false);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const triggerAutoSequence = useCallback(() => {
    clearTimers();
    setCrossPressed(false);
    setPose("idle");
    setSpeechVisible(false);

    // Pop up speech bubble, then close-eyes & nod twice before returning to original photo
    schedule(() => setSpeechVisible(true), 60);
    schedule(() => setPose("nod"), 480);
    schedule(() => setPose("idle"), 900);
    schedule(() => setPose("nod"), 1140);
    schedule(() => setPose("idle"), 1580);
  }, [clearTimers, schedule]);

  const triggerPs4Sequence = useCallback(() => {
    clearTimers();
    setSpeechVisible(false);
    setPose("idle");
    setCrossPressed(false);

    // Press PS4 X button, flap wings twice between original & wing-flap photo, then return
    schedule(() => setCrossPressed(true), 120);
    schedule(() => setPose("flap"), 220);
    schedule(() => setCrossPressed(false), 480);
    schedule(() => setPose("idle"), 560);
    schedule(() => setPose("flap"), 780);
    schedule(() => setPose("idle"), 1120);
  }, [clearTimers, schedule]);

  const selectMode = useCallback(
    (next: StageMode) => {
      // Clicking the active interactive mode again (or clicking Specs) reverts back to feature tree
      const resolved: StageMode = next === mode && next !== "specs" ? "specs" : next;
      clearTimers();
      setMode(resolved);
      setPose("idle");
      setSpeechVisible(false);
      setCrossPressed(false);

      if (resolved === "auto") {
        triggerAutoSequence();
      } else if (resolved === "ps4") {
        triggerPs4Sequence();
      }
    },
    [clearTimers, mode, triggerAutoSequence, triggerPs4Sequence],
  );

  useEffect(() => clearTimers, [clearTimers]);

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
      // Wait until the user has scrolled down and fully reached the Specifications section
      // before revealing Pair 1 (Head & Wings).
      const enterThreshold = 96;
      if (rect.top > enterThreshold) {
        setRevealedPairs(0);
        return;
      }

      const scrolled = Math.max(0, enterThreshold - rect.top);
      const scrollable = Math.max(1, rect.height - window.innerHeight + enterThreshold);
      const progress = Math.max(0, Math.min(1, scrolled / scrollable));
      const pairs = Math.max(1, Math.min(TOTAL_PAIRS, Math.floor(progress * TOTAL_PAIRS) + 1));
      setRevealedPairs(pairs);
    };

    const scheduleFrame = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", scheduleFrame);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleFrame);
      window.removeEventListener("resize", scheduleFrame);
    };
  }, []);

  const showFeatureTree = mode === "specs";

  return (
    <div className="panguan-spec-track" ref={trackRef}>
      <div className="panguan-spec-sticky">
        <header className="panguan-specs-intro">
          <p className="home-label">Specifications</p>
          <h2 className="home-title-lg">
            Built to feel alive.{" "}
            <span>
              {mode === "specs"
                ? "Scroll to explore."
                : mode === "auto"
                  ? "Acoustic Auto Mode."
                  : "PS4 Controller Emotes."}
            </span>
          </h2>
          <div className="panguan-mode-tabs" role="tablist" aria-label="PANGUAN interactive modes">
            {modeTabs.map((tab) => {
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? "panguan-mode-tabs__btn is-active" : "panguan-mode-tabs__btn"}
                  onClick={() => selectMode(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className={`panguan-spec-stage panguan-spec-stage--${mode}`}>
          <div className="panguan-spec-stage__halo" aria-hidden="true" />

          <div
            className={`panguan-spec-stage__robot panguan-spec-stage__robot--${pose}`}
          >
            <Image
              className={
                pose === "idle"
                  ? "panguan-stage-pose is-active"
                  : "panguan-stage-pose"
              }
              src="/panguan/panguan-cutout.png"
              alt="PANGUAN expressive animatronic robot hardware overview"
              width={768}
              height={1024}
              sizes="(max-width: 860px) 320px, 520px"
              priority
            />
            <Image
              className={
                pose === "nod"
                  ? "panguan-stage-pose panguan-stage-pose--overlay is-active"
                  : "panguan-stage-pose panguan-stage-pose--overlay"
              }
              src="/panguan/panguan-nod.png"
              alt="PANGUAN closing eyes and nodding in Auto Mode"
              width={768}
              height={1024}
              sizes="(max-width: 860px) 320px, 520px"
              aria-hidden={pose !== "nod"}
            />
            <Image
              className={
                pose === "flap"
                  ? "panguan-stage-pose panguan-stage-pose--overlay is-active"
                  : "panguan-stage-pose panguan-stage-pose--overlay"
              }
              src="/panguan/panguan-flap.png"
              alt="PANGUAN flapping both wings on PS4 controller X button press"
              width={768}
              height={1024}
              sizes="(max-width: 860px) 320px, 520px"
              aria-hidden={pose !== "flap"}
            />
            <div className="panguan-spec-stage__shadow" aria-hidden="true" />
          </div>

          {/* Interactive Auto Mode — Classic White Speech Bubble pointing outwards */}
          {mode === "auto" ? (
            <div className="panguan-demo-overlay panguan-demo-overlay--auto">
              <button
                type="button"
                className={
                  speechVisible
                    ? "panguan-speech-bubble is-visible"
                    : "panguan-speech-bubble"
                }
                onClick={triggerAutoSequence}
                aria-label="Ask PANGUAN: Are you a penguin?"
              >
                <span className="panguan-speech-bubble__text">Are you a penguin?</span>
              </button>
            </div>
          ) : null}

          {/* Interactive PS4 Controller Photo with Highlighted ✕ Button */}
          {mode === "ps4" ? (
            <div className="panguan-demo-overlay panguan-demo-overlay--ps4">
              <div className="panguan-ps4-stage">
                <div className="panguan-ps4-visual">
                  <Image
                    src="/panguan/ps4-controller.png"
                    alt="PS4 DualShock controller with X button highlighted"
                    width={640}
                    height={407}
                    sizes="(max-width: 860px) 260px, 310px"
                  />
                  <button
                    type="button"
                    className={
                      crossPressed
                        ? "panguan-ps4-x-hotspot is-pressed"
                        : "panguan-ps4-x-hotspot"
                    }
                    style={{ left: "79.79%", top: "31.88%" }}
                    onClick={triggerPs4Sequence}
                    aria-label="Press X button on PS4 controller to flap wings"
                  >
                    <span className="panguan-ps4-x-hotspot__pulse" aria-hidden="true" />
                  </button>
                </div>
                <p className="panguan-ps4-caption">
                  {crossPressed ? "✕ Pressed — Flapping wings" : "Press ✕ to flap"}
                </p>
              </div>
            </div>
          ) : null}

          <svg
            className={
              showFeatureTree
                ? "panguan-spec-svg"
                : "panguan-spec-svg is-hidden"
            }
            viewBox="0 0 1120 720"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {callouts.map((item) => {
              const isVisible = showFeatureTree && item.pair <= revealedPairs;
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

          <ul
            className={
              showFeatureTree
                ? "panguan-callout-labels"
                : "panguan-callout-labels is-hidden"
            }
            aria-label="PANGUAN hardware specifications"
            aria-hidden={!showFeatureTree}
          >
            {callouts.map((item) => {
              const isVisible = showFeatureTree && item.pair <= revealedPairs;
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
            revealedPairs >= TOTAL_PAIRS || !showFeatureTree ? "is-visible" : "",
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
