"use client";

import { useEffect, useRef, useState } from "react";
import { ONBOARDING_DONE_EVENT } from "@/components/Onboarding";

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
const ONBOARDING_FALLBACK_MS = 2350;
const VIDEO_W = 688;
const VIDEO_H = 576;
const TOTAL_PIXELS = VIDEO_W * VIDEO_H;

/**
 * Plays the original PANGUAN greeting animation with only the pure black
 * studio background removed (stacked RGB+Alpha MP4), keeping the penguin
 * and its natural ground shadow 100% intact on the warm light hero.
 */
export function PanguanHeroPenguin() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!container || !video || !canvas) {
      return;
    }

    const motion = window.matchMedia(MOTION_QUERY);
    if (!motion.matches) {
      setReducedMotion(true);
      return;
    }

    const outCtx = canvas.getContext("2d");
    const scratch = document.createElement("canvas");
    scratch.width = VIDEO_W;
    scratch.height = VIDEO_H * 2;
    const scratchCtx = scratch.getContext("2d", { willReadFrequently: true });
    if (!outCtx || !scratchCtx) {
      return;
    }

    let cancelled = false;
    let hasStarted = false;
    let inView = false;
    let onboardingTimer = 0;
    let rafId = 0;
    let paintedFirst = false;

    const renderCurrentFrame = () => {
      if (cancelled || video.readyState < 2) return;
      scratchCtx.drawImage(video, 0, 0, VIDEO_W, VIDEO_H * 2);
      const stacked = scratchCtx.getImageData(0, 0, VIDEO_W, VIDEO_H * 2);
      const data = stacked.data;
      const alphaOffset = TOTAL_PIXELS * 4;

      for (let i = 0; i < TOTAL_PIXELS; i++) {
        const p = i << 2;
        data[p + 3] = data[alphaOffset + p + 1];
      }

      const outImage = new ImageData(
        new Uint8ClampedArray(data.buffer, 0, alphaOffset),
        VIDEO_W,
        VIDEO_H,
      );
      outCtx.putImageData(outImage, 0, 0);

      if (!paintedFirst) {
        paintedFirst = true;
        setCanvasReady(true);
      }
    };

    const tick = () => {
      if (cancelled) return;
      renderCurrentFrame();
      if (!video.paused && !video.ended) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLoadedData = () => {
      renderCurrentFrame();
    };

    const onPlay = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(tick);
    };

    const onEnded = () => {
      window.cancelAnimationFrame(rafId);
      renderCurrentFrame();
    };

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("play", onPlay);
    video.addEventListener("ended", onEnded);
    if (video.readyState >= 2) {
      renderCurrentFrame();
    }

    const existingOnboarding = document.querySelector(".onboarding");
    let splashCleared = Boolean(window.__ocatOnboardingDone) || !existingOnboarding;

    const startPlayback = () => {
      if (
        cancelled ||
        hasStarted ||
        !splashCleared ||
        !inView ||
        document.hidden ||
        !motion.matches
      ) {
        return;
      }

      hasStarted = true;
      observer.disconnect();
      video.currentTime = 0;
      const promise = video.play();
      if (promise !== undefined) {
        promise.catch(() => {
          // Ignore autoplay interruption if tab switches mid-start.
        });
      }
    };

    const markSplashCleared = () => {
      if (splashCleared || cancelled) {
        return;
      }
      splashCleared = true;
      window.clearTimeout(onboardingTimer);
      startPlayback();
    };

    if (!splashCleared) {
      window.addEventListener(ONBOARDING_DONE_EVENT, markSplashCleared, { once: true });
      onboardingTimer = window.setTimeout(markSplashCleared, ONBOARDING_FALLBACK_MS);
    }

    const onVisibilityChange = () => {
      startPlayback();
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || cancelled) {
        return;
      }
      hasStarted = false;
      splashCleared =
        Boolean(window.__ocatOnboardingDone) || !document.querySelector(".onboarding");
      inView = true;
      startPlayback();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        startPlayback();
      },
      { threshold: 0.25 },
    );

    observer.observe(container);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.clearTimeout(onboardingTimer);
      window.cancelAnimationFrame(rafId);
      video.pause();
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("ended", onEnded);
      observer.disconnect();
      window.removeEventListener(ONBOARDING_DONE_EVENT, markSplashCleared);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  if (reducedMotion) {
    return (
      <div className="panguan-hero__penguin" ref={containerRef}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="panguan-hero__video"
          src="/panguan/panguan-hero-end-nobg.png"
          alt="PANGUAN expressive animatronic robot"
          width={VIDEO_W}
          height={VIDEO_H}
        />
      </div>
    );
  }

  return (
    <div className="panguan-hero__penguin" ref={containerRef}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="panguan-hero__video"
        src="/panguan/panguan-hero-poster-nobg.png"
        alt="PANGUAN expressive animatronic robot"
        width={VIDEO_W}
        height={VIDEO_H}
        style={
          canvasReady
            ? { position: "absolute", inset: 0, opacity: 0, pointerEvents: "none" }
            : undefined
        }
      />
      <canvas
        ref={canvasRef}
        className="panguan-hero__video"
        width={VIDEO_W}
        height={VIDEO_H}
        style={
          canvasReady
            ? undefined
            : { position: "absolute", inset: 0, opacity: 0, pointerEvents: "none" }
        }
        role="img"
        aria-label="PANGUAN expressive animatronic robot greeting animation"
      />
      <video
        ref={videoRef}
        src="/panguan/panguan-hero-nobg.mp4"
        width={VIDEO_W}
        height={VIDEO_H * 2}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        style={{ display: "none" }}
      />
    </div>
  );
}
