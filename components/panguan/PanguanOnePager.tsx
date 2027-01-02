"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import onePagerB2bImage from "../../public/panguan/panguan-one-pager-b2b.jpg";
import onePagerHomeImage from "../../public/panguan/panguan-one-pager.jpg";

type SellSheet = {
  id: "b2b" | "b2c";
  label: string;
  shortLabel: string;
  note: string;
  image: StaticImageData;
  href: string;
  downloadName: string;
  alt: string;
};

const SHEETS: SellSheet[] = [
  {
    id: "b2b",
    label: "B2B — Exhibitions & Care",
    shortLabel: "B2B — Exhibitions & Care",
    note: "Exhibitions, trade shows, theme parks & elderly care homes",
    image: onePagerB2bImage,
    href: "/panguan/panguan-one-pager-b2b.jpg",
    downloadName: "PANGUAN-Sell-Sheet-B2B.jpg",
    alt: "PANGUAN B2B product one-pager for exhibitions, theme parks, and elderly care homes, showing hardware specs, rental pricing ($5,800 HKD full day, $3,500 HKD 4 hours), and Auto/PS4 operating modes",
  },
  {
    id: "b2c",
    label: "B2C — Home Companion",
    shortLabel: "B2C — Home Companion",
    note: "Personal companionship and shared moments at home",
    image: onePagerHomeImage,
    href: "/panguan/panguan-one-pager.jpg",
    downloadName: "PANGUAN-Sell-Sheet-Home.jpg",
    alt: "PANGUAN B2C home companion product one-pager showing hardware specs, rental pricing ($5,800 HKD full day, $3,500 HKD 4 hours), and Auto/PS4 operating modes",
  },
];

const AUTO_SWITCH_MS = 6000;

export function PanguanOnePager() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const activeSheet = SHEETS[activeIndex];
  const autoRunning = !hovered && !manualPaused && !open;

  useEffect(() => {
    if (!autoRunning) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % SHEETS.length);
    }, AUTO_SWITCH_MS);

    return () => window.clearInterval(timer);
  }, [autoRunning]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const trigger = triggerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        setManualPaused(true);
        setActiveIndex((current) => (current + 1) % SHEETS.length);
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

  const handleSelect = (index: number) => {
    setActiveIndex(index);
    setManualPaused(true);
  };

  return (
    <div
      className="panguan-onepager"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="panguan-onepager__toolbar">
        <div className="panguan-onepager__tabs" role="tablist" aria-label="PANGUAN use case sell sheets">
          {SHEETS.map((sheet, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={sheet.id}
                type="button"
                role="tab"
                id={`onepager-tab-${sheet.id}`}
                aria-selected={isActive}
                aria-controls="onepager-stage-panel"
                className={
                  isActive
                    ? autoRunning
                      ? "panguan-onepager__tab is-active is-auto"
                      : "panguan-onepager__tab is-active"
                    : "panguan-onepager__tab"
                }
                onClick={() => handleSelect(index)}
              >
                <span>{sheet.label}</span>
              </button>
            );
          })}
        </div>
        <p className="panguan-onepager__note">{activeSheet.note}</p>
      </div>

      <button
        ref={triggerRef}
        type="button"
        id="onepager-stage-panel"
        role="tabpanel"
        aria-labelledby={`onepager-tab-${activeSheet.id}`}
        className="panguan-onepager__frame"
        onClick={() => setOpen(true)}
        aria-label={`Open ${activeSheet.label} sell sheet in fullscreen`}
      >
        <span className="panguan-onepager__slides">
          {SHEETS.map((sheet, index) => (
            <Image
              key={sheet.id}
              src={sheet.image}
              alt={sheet.alt}
              sizes="(max-width: 1199px) calc(100vw - 48px), 1120px"
              className={
                index === activeIndex
                  ? "panguan-onepager__image is-active"
                  : "panguan-onepager__image"
              }
              aria-hidden={index !== activeIndex}
              unoptimized
            />
          ))}
        </span>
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
        <Link className="home-button home-button--prominent" href="/rental">
          Rent PANGUAN
        </Link>
        <button
          type="button"
          className="home-button home-button--ghost"
          onClick={() => setOpen(true)}
        >
          View Fullscreen
        </button>
        <a
          className="home-button home-button--ghost"
          href={activeSheet.href}
          download={activeSheet.downloadName}
        >
          Download Sell Sheet
        </a>
        <a
          className="home-button home-button--ghost"
          href={activeSheet.href}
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
          aria-label={`PANGUAN Product One-Pager — ${activeSheet.label}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div className="panguan-lightbox__panel">
            <div className="panguan-lightbox__bar">
              <div className="panguan-lightbox__left">
                <span className="panguan-lightbox__title">PANGUAN — Product One-Pager</span>
                <div className="panguan-lightbox__tabs" role="tablist" aria-label="Switch sell sheet">
                  {SHEETS.map((sheet, index) => (
                    <button
                      key={sheet.id}
                      type="button"
                      role="tab"
                      aria-selected={index === activeIndex}
                      className={
                        index === activeIndex
                          ? "panguan-lightbox__tab is-active"
                          : "panguan-lightbox__tab"
                      }
                      onClick={() => handleSelect(index)}
                    >
                      {sheet.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="panguan-lightbox__controls">
                <Link
                  className="home-button home-button--prominent panguan-lightbox__btn"
                  href="/rental"
                  onClick={() => setOpen(false)}
                >
                  Rent PANGUAN
                </Link>
                <a
                  className="home-button home-button--ghost panguan-lightbox__btn"
                  href={activeSheet.href}
                  download={activeSheet.downloadName}
                >
                  Download
                </a>
                <a
                  className="home-button home-button--ghost panguan-lightbox__btn"
                  href={activeSheet.href}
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
                src={activeSheet.image}
                alt={activeSheet.alt}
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
