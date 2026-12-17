"use client";

import { useEffect, useRef, useState } from "react";

const EMAIL = "hello@ocatrobotics.com";
const INSTAGRAM_HANDLE = "@ocat_limited";
const INSTAGRAM_URL =
  "https://www.instagram.com/ocat_limited?lqvp=OWZ6dGZsaG13cjFi&utm_source=qr";

export function FooterContact() {
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!qrOpen) {
      return;
    }

    const trigger = triggerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setQrOpen(false);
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
  }, [qrOpen]);

  const handleCopyEmail = async () => {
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
    <div className="site-footer__contact">
      <h2>Contact</h2>
      <div className="site-footer__contact-body">
        <div className="site-footer__contact-items">
          <div className="site-footer__contact-group">
            <span className="site-footer__contact-label">Email</span>
            <div className="site-footer__email-row">
              <a className="site-footer__contact-link" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              <button
                type="button"
                className={copied ? "site-footer__copy is-copied" : "site-footer__copy"}
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copied ? (
                  <>
                    <CheckIcon />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="site-footer__contact-group">
            <span className="site-footer__contact-label">Instagram</span>
            <a
              className="site-footer__contact-link site-footer__instagram-link"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <InstagramIcon />
              <span>{INSTAGRAM_HANDLE}</span>
            </a>
          </div>
        </div>

        <button
          ref={triggerRef}
          type="button"
          className="site-footer__qr-btn"
          onClick={() => setQrOpen(true)}
          aria-label="Enlarge Instagram QR code for @ocat_limited"
        >
          <span className="site-footer__qr-card">
            <span
              className="site-footer__qr-mask"
              role="img"
              aria-label="Instagram QR code for @ocat_limited"
            />
          </span>
          <span className="site-footer__qr-caption">Click to enlarge</span>
        </button>
      </div>

      {qrOpen && (
        <div
          className="qr-modal"
          role="dialog"
          aria-modal="true"
          aria-label="OCAT Robotics Instagram QR Code"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setQrOpen(false);
            }
          }}
        >
          <div className="qr-modal__panel">
            <div className="qr-modal__header">
              <div>
                <p className="qr-modal__eyebrow">Instagram</p>
                <p className="qr-modal__handle">{INSTAGRAM_HANDLE}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="qr-modal__close"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR code"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="qr-modal__card">
              <span
                className="qr-modal__mask"
                role="img"
                aria-label="Instagram QR code for @ocat_limited"
              />
            </div>

            <div className="qr-modal__actions">
              <a
                className="qr-modal__primary"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Instagram
              </a>
              <a className="qr-modal__secondary" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
