"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const EMAIL = "hello@ocatrobotics.com";
const MAILTO_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent(
  "PANGUAN Demo Request",
)}&body=${encodeURIComponent(
  "Hi OCAT Robotics team,\n\nI'd like to request a demo of PANGUAN.\n\nOrganization / Use case: \nPreferred timing: \n",
)}`;
const INSTAGRAM_HANDLE = "@ocat_limited";
const INSTAGRAM_URL =
  "https://www.instagram.com/ocat_limited?lqvp=OWZ6dGZsaG13cjFi&utm_source=qr";

export function RequestDemoButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!open) return;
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      const input = document.createElement("input");
      input.value = EMAIL;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="home-button"
        onClick={() => setOpen(true)}
      >
        Request Demo
      </button>

      {open &&
        createPortal(
          <div
            className="qr-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Request a PANGUAN Demo"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setOpen(false);
              }
            }}
          >
            <div className="qr-modal__panel demo-modal__panel">
              <div className="qr-modal__header">
                <div>
                  <p className="qr-modal__eyebrow">Request Demo</p>
                  <p className="qr-modal__handle">Experience PANGUAN</p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  className="qr-modal__close"
                  onClick={() => setOpen(false)}
                  aria-label="Close demo dialog"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <p className="demo-modal__lede">
                Reach out to schedule a live demonstration, exhibition rental, or home companion
                inquiry with our team.
              </p>

              <div className="demo-modal__email-card">
                <span className="demo-modal__email-label">Direct Email</span>
                <div className="demo-modal__email-row">
                  <a className="demo-modal__email-link" href={MAILTO_HREF}>
                    {EMAIL}
                  </a>
                  <button
                    type="button"
                    className={copied ? "site-footer__copy is-copied" : "site-footer__copy"}
                    onClick={handleCopy}
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="qr-modal__actions">
                <a className="qr-modal__primary" href={MAILTO_HREF}>
                  Send Demo Email
                </a>
                <a
                  className="qr-modal__secondary"
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Or message us on Instagram ({INSTAGRAM_HANDLE})
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
