"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const frameWidth = 192;
const frameHeight = 208;
const sheetColumns = 8;
const sheetRows = 14;
const firstLookFrame = 9 * sheetColumns;
const lookDirections = 16;
const mousePause = 320;
const cursorGestureIntervalMs = 1900;

type SequenceKind = "normal" | "waddle-right" | "waddle-left";
type Sequence = { row: number; durations: readonly number[]; kind?: SequenceKind };

const idle: Sequence = { row: 0, durations: [240, 110, 110, 130, 130, 260] };
const waddleDurations = [125, 125, 125, 125, 125, 125, 125, 190];

const gestures: Sequence[] = [
  { row: 1, durations: waddleDurations, kind: "waddle-right" }, // Waddle right
  { row: 2, durations: waddleDurations, kind: "waddle-left" }, // Waddle left
  { row: 3, durations: [140, 140, 160, 300] }, // Wave
  { row: 4, durations: [140, 140, 140, 140, 280] }, // Jump
  { row: 5, durations: [140, 140, 150, 160, 220, 160, 140, 240] }, // Bow / Disappointed
  { row: 6, durations: [170, 160, 150, 160, 240, 300] }, // Fixing bow tie
  { row: 7, durations: [120, 120, 120, 120, 120, 220] }, // Working
  { row: 8, durations: [150, 150, 150, 150, 320, 240] }, // Reviewing + smile
  { row: 11, durations: [170, 160, 220, 230, 260, 230, 170, 240] }, // Teddy bear hug
  { row: 12, durations: [170, 160, 220, 260, 280, 200, 170, 240] }, // Butler tea service
  { row: 13, durations: [140, 160, 190, 140, 170, 180, 160, 260] }, // Very happy companion bounce
];

// Horizontal offset (px) and waddle roll (deg) per frame for walking rows
const waddleOffsets = [6, 16, 26, 32, 28, 20, 10, 0];
const waddleTilts = [-4, 4, -4, 4, -4, 4, -3, 0];

function shuffleIndices(length: number, avoidFirst?: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst !== undefined && arr.length > 1 && arr[0] === avoidFirst) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function RobotPenguin() {
  const figureRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<number | null>(null);
  const [waddleTransform, setWaddleTransform] = useState<string>("");
  const [sheetLoaded, setSheetLoaded] = useState(false);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;

    const motion = window.matchMedia(motionPreference);
    let pointer: PointerEvent | null = null;
    let lastMousePosition: { x: number; y: number } | undefined;
    let animationFrame = 0;
    let timer = 0;
    let inView = false;
    let playing = false;
    let gestureLocked = false;
    let trackingStartedAt = 0;
    let lastGestureIdx: number | undefined;
    let bag: number[] = [];

    function nextGesture(): Sequence {
      if (bag.length === 0) {
        bag = shuffleIndices(gestures.length, lastGestureIdx);
      }
      const idx = bag.shift()!;
      lastGestureIdx = idx;
      return gestures[idx];
    }

    function clearPlayback() {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(animationFrame);
      pointer = null;
      animationFrame = 0;
      gestureLocked = false;
      trackingStartedAt = 0;
      setWaddleTransform("");
    }

    function applyWaddle(sequence: Sequence, index: number) {
      if (sequence.kind === "waddle-right") {
        const dx = waddleOffsets[index] ?? 0;
        const rot = waddleTilts[index] ?? 0;
        setWaddleTransform(`translateX(${dx}px) rotate(${rot}deg)`);
      } else if (sequence.kind === "waddle-left") {
        const dx = -(waddleOffsets[index] ?? 0);
        const rot = -(waddleTilts[index] ?? 0);
        setWaddleTransform(`translateX(${dx}px) rotate(${rot}deg)`);
      } else {
        setWaddleTransform("");
      }
    }

    function playSequence(
      sequence: Sequence,
      onComplete: () => void,
      index = 0,
      lock = false,
    ) {
      gestureLocked = lock;
      setFrame(sequence.row * sheetColumns + index);
      applyWaddle(sequence, index);
      timer = window.setTimeout(() => {
        if (index + 1 < sequence.durations.length) {
          playSequence(sequence, onComplete, index + 1, lock);
        } else {
          gestureLocked = false;
          setWaddleTransform("");
          onComplete();
        }
      }, sequence.durations[index]);
    }

    function playGesture() {
      const gesture = nextGesture();
      playSequence(gesture, playIdle, 0, true);
    }

    function playIdle() {
      playSequence(idle, playGesture, 0, false);
    }

    function stopTracking() {
      if (!pointer) return;
      if (gestureLocked) {
        pointer = null;
        trackingStartedAt = 0;
        return;
      }
      clearPlayback();
      playGesture();
    }

    function syncPlayback() {
      const canPlay = inView && motion.matches && !document.hidden;
      if (playing === canPlay) return;

      playing = canPlay;
      clearPlayback();
      lastMousePosition = undefined;
      if (playing) {
        playIdle();
      } else {
        setFrame(null);
      }
    }

    const updateLook = () => {
      animationFrame = 0;
      if (!pointer || gestureLocked) return;

      const bounds = figure.getBoundingClientRect();
      // The poses are ordered clockwise from straight up.
      const offsetX = pointer.clientX - (bounds.left + bounds.width / 2);
      const offsetY = pointer.clientY - (bounds.top + bounds.height * 0.32);
      const angle = Math.atan2(offsetX, -offsetY);
      const direction = Math.round((angle * lookDirections) / (2 * Math.PI));
      const nearestFrame = (direction + lookDirections) % lookDirections;
      setWaddleTransform("");
      setFrame(Math.hypot(offsetX, offsetY) < 14 ? 0 : firstLookFrame + nearestFrame);
    };

    function trackPointer(event: PointerEvent) {
      if (!playing) return;
      if (event.pointerType !== "mouse") {
        stopTracking();
        return;
      }

      const { clientX: x, clientY: y } = event;
      if (lastMousePosition?.x === x && lastMousePosition.y === y) return;
      lastMousePosition = { x, y };

      // Let an active personality animation finish cleanly instead of aborting it on tiny mouse jitters.
      if (gestureLocked) return;

      const now = performance.now();
      if (!trackingStartedAt) {
        trackingStartedAt = now;
      }

      // While tracking the cursor, periodically perform a personality animation so all animations appear!
      if (now - trackingStartedAt >= cursorGestureIntervalMs) {
        clearPlayback();
        playGesture();
        return;
      }

      pointer = event;
      window.clearTimeout(timer);
      timer = window.setTimeout(stopTracking, mousePause);
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(updateLook);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(figure);
    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("blur", stopTracking);
    document.documentElement.addEventListener("pointerleave", stopTracking);
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", syncPlayback);

    return () => {
      clearPlayback();
      observer.disconnect();
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("blur", stopTracking);
      document.documentElement.removeEventListener("pointerleave", stopTracking);
      document.removeEventListener("visibilitychange", syncPlayback);
      motion.removeEventListener("change", syncPlayback);
    };
  }, []);

  const showSprite = frame !== null && sheetLoaded;
  const column = (frame ?? 0) % sheetColumns;
  const row = Math.floor((frame ?? 0) / sheetColumns);

  return (
    <div
      className="home-robot__image"
      ref={figureRef}
      data-animated={showSprite || undefined}
      style={{
        transform: waddleTransform || undefined,
        transition: "transform 125ms ease-in-out",
      }}
    >
      <Image
        className="home-robot__still"
        src="/home/pebble-still.webp"
        alt="PANGUAN, a soft gray robotic penguin wearing a dark brown plaid bow tie"
        width={frameWidth}
        height={frameHeight}
        unoptimized
      />
      {(frame !== null || sheetLoaded) && (
        <div className="home-robot__sprite" aria-hidden="true">
          <Image
            src="/home/pebble-motion.webp"
            alt=""
            width={frameWidth * sheetColumns}
            height={frameHeight * sheetRows}
            style={{
              width: `${sheetColumns * 100}%`,
              transform: `translate(${(-column * 100) / sheetColumns}%, ${(-row * 100) / sheetRows}%)`,
            }}
            onLoad={() => setSheetLoaded(true)}
            unoptimized
          />
        </div>
      )}
    </div>
  );
}
