"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const lookDirections = 16;
const frontFrame = lookDirections;
const sheetFrames = lookDirections + 1;
const frameWidth = 192;
const frameHeight = 208;

export function RobotPenguin() {
  const figureRef = useRef<HTMLDivElement>(null);
  const [lookFrame, setLookFrame] = useState<number | null>(null);
  const [sheetLoaded, setSheetLoaded] = useState(false);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;

    const motion = window.matchMedia(motionPreference);
    let pointer: PointerEvent | null = null;
    let animationFrame = 0;

    function resetLook() {
      pointer = null;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      setLookFrame(null);
    }

    const scheduleLook = () => {
      if (!pointer || animationFrame) return;

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        if (!pointer) return;

        const bounds = figure.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
          setLookFrame(null);
          return;
        }

        // Measure clockwise from straight up to match the order of the sprite frames.
        const offsetX = pointer.clientX - (bounds.left + bounds.width / 2);
        const offsetY = pointer.clientY - (bounds.top + bounds.height * 0.32);
        const angle = Math.atan2(offsetX, -offsetY);
        const direction = Math.round((angle * lookDirections) / (2 * Math.PI));
        const nearestFrame = (direction + lookDirections) % lookDirections;
        setLookFrame(Math.hypot(offsetX, offsetY) < 14 ? frontFrame : nearestFrame);
      });
    };

    function trackPointer(event: PointerEvent) {
      if (!motion.matches) return;
      if (event.pointerType !== "mouse") {
        if (pointer) resetLook();
        return;
      }

      pointer = event;
      scheduleLook();
    }

    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("scroll", scheduleLook, { passive: true });
    window.addEventListener("resize", scheduleLook);
    window.addEventListener("blur", resetLook);
    document.documentElement.addEventListener("pointerleave", resetLook);
    motion.addEventListener("change", resetLook);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("scroll", scheduleLook);
      window.removeEventListener("resize", scheduleLook);
      window.removeEventListener("blur", resetLook);
      document.documentElement.removeEventListener("pointerleave", resetLook);
      motion.removeEventListener("change", resetLook);
    };
  }, []);

  const looking = lookFrame !== null && sheetLoaded;

  return (
    <div className="home-robot__image" ref={figureRef} data-looking={looking || undefined}>
      <picture>
        <source
          media={motionPreference}
          srcSet="/home/pebble-jump.webp"
          type="image/webp"
        />
        <Image
          src="/home/pebble-still.webp"
          alt="Pebble, a soft gray penguin mascot"
          width={frameWidth}
          height={frameHeight}
          unoptimized
        />
      </picture>
      {(lookFrame !== null || sheetLoaded) && (
        <div className="home-robot__look" aria-hidden="true">
          <Image
            src="/home/pebble-look.webp"
            alt=""
            width={frameWidth * sheetFrames}
            height={frameHeight}
            style={{
              width: `${sheetFrames * 100}%`,
              transform: `translateX(${(-(lookFrame ?? frontFrame) * 100) / sheetFrames}%)`,
            }}
            onLoad={() => setSheetLoaded(true)}
            unoptimized
          />
        </div>
      )}
    </div>
  );
}
