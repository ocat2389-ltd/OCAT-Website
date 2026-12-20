"use client";

import Image from "next/image";
import { useState } from "react";
import { OcatCatMark } from "@/components/OcatCatMark";

export const ONBOARDING_DONE_EVENT = "ocat:onboarding-done";

declare global {
  interface Window {
    __ocatOnboardingDone?: boolean;
  }
}

export function Onboarding() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return null;
  }

  return (
    <div
      className="onboarding"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          window.__ocatOnboardingDone = true;
          window.dispatchEvent(new Event(ONBOARDING_DONE_EVENT));
          setVisible(false);
        }
      }}
    >
      <div className="onboarding__lockup">
        <OcatCatMark className="onboarding__cat" autoPlayDelay={360} />
        <Image
          className="onboarding__wordmark"
          src="/brand/ocat-wordmark-light.png"
          alt=""
          width={242}
          height={119}
          priority
          unoptimized
        />
      </div>
    </div>
  );
}
