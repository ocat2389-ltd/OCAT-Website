"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const frameWidth = 192;
const frameHeight = 208;
const sheetColumns = 8;
const sheetRows = 11;
const firstLookFrame = 9 * sheetColumns;
const lookDirections = 16;
const mousePause = 240;

type Sequence = { row: number; durations: readonly number[] };

const idle: Sequence = { row: 0, durations: [280, 110, 110, 140, 140, 320] };
const waddleDurations = [120, 120, 120, 120, 120, 120, 120, 220];
const gestures: Sequence[] = [
  { row: 1, durations: waddleDurations }, // Waddle right
  { row: 2, durations: waddleDurations }, // Waddle left
  { row: 3, durations: [140, 140, 140, 280] }, // Wave
  { row: 4, durations: [140, 140, 140, 140, 280] }, // Jump
  { row: 5, durations: [140, 140, 140, 140, 140, 140, 140, 240] }, // Disappointed
  { row: 6, durations: [150, 150, 150, 150, 150, 260] }, // Waiting
  { row: 7, durations: [120, 120, 120, 120, 120, 220] }, // Working
  { row: 8, durations: [150, 150, 150, 150, 150, 280] }, // Reviewing
];

export function RobotPenguin() {
  const figureRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<number | null>(null);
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
    let previousGesture: Sequence | undefined;

    function clearPlayback() {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(animationFrame);
      pointer = null;
      animationFrame = 0;
    }

    function playSequence(sequence: Sequence, onComplete: () => void, index = 0) {
      setFrame(sequence.row * sheetColumns + index);
      timer = window.setTimeout(() => {
        if (index + 1 < sequence.durations.length) {
          playSequence(sequence, onComplete, index + 1);
        } else {
          onComplete();
        }
      }, sequence.durations[index]);
    }

    function playGesture() {
      const choices = gestures.filter((gesture) => gesture !== previousGesture);
      const gesture = choices[Math.floor(Math.random() * choices.length)];
      previousGesture = gesture;
      playSequence(gesture, playIdle);
    }

    function playIdle() {
      playSequence(idle, playGesture);
    }

    function stopTracking() {
      if (!pointer) return;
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
      if (!pointer) return;

      const bounds = figure.getBoundingClientRect();
      // The poses are ordered clockwise from straight up.
      const offsetX = pointer.clientX - (bounds.left + bounds.width / 2);
      const offsetY = pointer.clientY - (bounds.top + bounds.height * 0.32);
      const angle = Math.atan2(offsetX, -offsetY);
      const direction = Math.round((angle * lookDirections) / (2 * Math.PI));
      const nearestFrame = (direction + lookDirections) % lookDirections;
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
    <div className="home-robot__image" ref={figureRef} data-animated={showSprite || undefined}>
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
