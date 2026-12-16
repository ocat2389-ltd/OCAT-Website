"use client";

import Image from "next/image";
import { useState } from "react";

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
          setVisible(false);
        }
      }}
    >
      <div className="onboarding__card">
        <Image
          className="onboarding__logo"
          src="/brand/ocat-logo-dark.png"
          alt=""
          width={96}
          height={122}
          priority
          unoptimized
        />
      </div>
    </div>
  );
}
