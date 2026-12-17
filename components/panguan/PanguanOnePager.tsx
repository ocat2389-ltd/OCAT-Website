"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import onePagerImage from "../../public/panguan/panguan-one-pager.jpg";

const ONE_PAGER_HREF = "/panguan/panguan-one-pager.jpg";
const ONE_PAGER_ALT =
  "PANGUAN product one-pager showing hardware specs, rental pricing ($5,800 HKD full day, $3,500 HKD 4 hours), and Auto/PS4 operating modes";

export function PanguanOnePager() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const trigger = triggerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <div className="panguan-onepager">
      <button
        ref={triggerRef}
        type="button"
        className="panguan-onepager__frame"
        onClick={() => setOpen(true)}
        aria-label="Open PANGUAN product one-pager in fullscreen"
      >
        <Image
          src={onePagerImage}
          alt={ONE_PAGER_ALT}
          sizes="(max-width: 1199px) calc(100vw - 48px), 1120px"
          className="panguan-onepager__image"
          unoptimized
        />
        <span className="panguan-onepager__badge" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 3 21 3 21 9" />
            <polyline points="9 21 3 21 3 15" />
            <line x1="21" y1="3" x2="14" y2="10" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </svg>
          Click to expand
        </span>
      </button>

      <div className="panguan-onepager__actions">
        <button
          type="button"
          className="home-button home-button--prominent"
          onClick={() => setOpen(true)}
        >
          View Fullscreen
        </button>
        <a
          className="home-button home-button--ghost"
          href={ONE_PAGER_HREF}
          download="PANGUAN-Product-One-Pager.jpg"
        >
          Download Sell Sheet
        </a>
        <a
          className="home-button home-button--ghost"
          href={ONE_PAGER_HREF}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Full Size
        </a>
      </div>

      {open && (
        <div
          className="panguan-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="PANGUAN Product One-Pager"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div className="panguan-lightbox__panel">
            <div className="panguan-lightbox__bar">
              <span className="panguan-lightbox__title">PANGUAN — Product One-Pager</span>
              <div className="panguan-lightbox__controls">
                <a
                  className="home-button home-button--ghost panguan-lightbox__btn"
                  href={ONE_PAGER_HREF}
                  download="PANGUAN-Product-One-Pager.jpg"
                >
                  Download
                </a>
                <a
                  className="home-button home-button--ghost panguan-lightbox__btn"
                  href={ONE_PAGER_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Full Size
                </a>
                <button
                  ref={closeRef}
                  type="button"
                  className="panguan-lightbox__close"
                  onClick={() => setOpen(false)}
                  aria-label="Close fullscreen preview"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="panguan-lightbox__stage">
              <Image
                src={onePagerImage}
                alt={ONE_PAGER_ALT}
                sizes="96vw"
                className="panguan-lightbox__image"
                priority
                unoptimized
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
