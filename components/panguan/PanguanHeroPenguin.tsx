"use client";

import { useEffect, useRef, useState } from "react";

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
const ONBOARDING_FALLBACK_MS = 1700;

/**
 * Plays the native 30 FPS black-background hero MP4 once on page entry, refresh,
 * or re-entry (after the global splash clears), blended seamlessly into the dark
 * hero canvas via mix-blend-mode: lighten. Stops and holds on the video's final
 * frame while scrolling.
 */
export function PanguanHeroPenguin() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) {
      return;
    }

    const motion = window.matchMedia(MOTION_QUERY);
    if (!motion.matches) {
      setReducedMotion(true);
      return;
    }

    let cancelled = false;
    let hasStarted = false;
    let inView = false;
    let onboardingTimer = 0;

    const existingOnboarding = document.querySelector(".onboarding");
    let splashCleared = !existingOnboarding;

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

    const onOnboardingEnd = (event: Event) => {
      if (event.target === existingOnboarding) {
        markSplashCleared();
      }
    };

    if (existingOnboarding) {
      existingOnboarding.addEventListener("animationend", onOnboardingEnd);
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
      splashCleared = !document.querySelector(".onboarding");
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
      video.pause();
      observer.disconnect();
      existingOnboarding?.removeEventListener("animationend", onOnboardingEnd);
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
          src="/panguan/panguan-hero-end.jpg"
          alt="PANGUAN expressive animatronic robot"
          width={688}
          height={576}
        />
      </div>
    );
  }

  return (
    <div className="panguan-hero__penguin" ref={containerRef}>
      <video
        ref={videoRef}
        className="panguan-hero__video"
        src="/panguan/panguan-hero.mp4"
        poster="/panguan/panguan-hero-poster.jpg"
        width={688}
        height={576}
        muted
        playsInline
        preload="auto"
        aria-label="PANGUAN expressive animatronic robot greeting animation"
      />
    </div>
  );
}
