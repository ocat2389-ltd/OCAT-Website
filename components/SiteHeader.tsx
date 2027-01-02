"use client";

import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { OcatCatMark } from "@/components/OcatCatMark";
import { ONBOARDING_DONE_EVENT } from "@/components/Onboarding";

export type NavTheme = "hero" | "dark" | "light";

type NavItem =
  | { kind: "route"; href: Route; label: string; matchPath?: string; sectionId?: string }
  | { kind: "anchor"; href: string; label: string; sectionId: string };

const navItems: readonly NavItem[] = [
  { kind: "route", href: "/", label: "Home", matchPath: "/", sectionId: "hero" },
  { kind: "route", href: "/#about", label: "Vision", sectionId: "about" },
  { kind: "route", href: "/#robot", label: "Robot", sectionId: "robot" },
  { kind: "route", href: "/panguan", label: "PANGUAN", matchPath: "/panguan" },
  { kind: "route", href: "/rental", label: "Rental", matchPath: "/rental" },
  { kind: "route", href: "/#features", label: "Use Cases", sectionId: "features" },
  { kind: "route", href: "/#testimonials", label: "Testimonials", sectionId: "testimonials" },
  { kind: "route", href: "/blog", label: "Blog", matchPath: "/blog" },
  { kind: "anchor", href: "#contact", label: "Contact", sectionId: "contact" },
];

// Below this width the inline links collapse into the full-screen menu (keep in sync with globals.css).
const MENU_QUERY = "(max-width: 820px)";

interface PillRect {
  left: number;
  width: number;
  height: number;
}

function getRouteDefaultHref(pathname: string | null): string {
  if (!pathname || pathname === "/") return "/";
  if (pathname === "/panguan" || pathname.startsWith("/panguan/")) return "/panguan";
  if (pathname === "/rental" || pathname.startsWith("/rental/")) return "/rental";
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "/blog";
  return "/";
}

function getHrefForHash(hash: string, pathname: string | null): string | null {
  const id = hash.replace(/^#/, "");
  if (!id) return null;
  if (id === "contact") return "#contact";
  if (pathname === "/") {
    const found = navItems.find((item) => item.sectionId === id);
    if (found) return found.href;
  }
  return null;
}

export function SiteHeader({ initialTheme: _initialTheme = "light" }: { initialTheme?: NavTheme }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const clickLockUntilRef = useRef(0);

  const [open, setOpen] = useState(false);
  const [catPlayKey, setCatPlayKey] = useState(0);
  const [barHovered, setBarHovered] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pillRect, setPillRect] = useState<PillRect | null>(null);
  const [pillShouldAnimate, setPillShouldAnimate] = useState(false);
  const [activeHref, setActiveHref] = useState<string>(() => getRouteDefaultHref(pathname));
  const hadActivePillRef = useRef(false);

  const measureItem = useCallback((index: number) => {
    const navEl = navRef.current;
    const itemEl = itemRefs.current[index];
    if (!navEl || !itemEl) return;

    // Use offsetLeft / offsetWidth so CSS scale() transforms on the hovered link
    // don't skew the container-relative pill position.
    setPillRect({
      left: itemEl.offsetLeft,
      width: itemEl.offsetWidth,
      height: itemEl.offsetHeight,
    });
  }, []);

  const handleItemEnter = useCallback(
    (index: number) => {
      const shouldSlide = hadActivePillRef.current;
      hadActivePillRef.current = true;
      setPillShouldAnimate(shouldSlide);
      setHoveredIndex(index);
      measureItem(index);
    },
    [measureItem],
  );

  const handleNavLeave = useCallback(() => {
    hadActivePillRef.current = false;
    setHoveredIndex(null);
    setPillShouldAnimate(false);
  }, []);

  const handleItemClick = useCallback((item: NavItem) => {
    setActiveHref(item.href);
    // Pause scroll-spy briefly while smooth scrolling settles on the clicked section
    clickLockUntilRef.current = performance.now() + 750;
  }, []);

  // Sync active dot with route, URL hash, and live scroll position across sections
  useEffect(() => {
    const defaultHref = getRouteDefaultHref(pathname);
    const initialFromHash =
      typeof window !== "undefined" ? getHrefForHash(window.location.hash, pathname) : null;
    setActiveHref(initialFromHash ?? defaultHref);

    let raf = 0;

    const updateFromScroll = () => {
      raf = 0;
      if (performance.now() < clickLockUntilRef.current) {
        return;
      }

      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const contactEl = document.getElementById("contact");

      // If scrolled near the bottom footer, highlight Contact
      if (
        contactEl &&
        (scrollBottom >= docHeight - 40 ||
          contactEl.getBoundingClientRect().top <= window.innerHeight * 0.45)
      ) {
        setActiveHref("#contact");
        return;
      }

      if (pathname !== "/") {
        setActiveHref(defaultHref);
        return;
      }

      // On Home, track whichever section crosses the upper-third viewport probe
      const probeY = Math.max(96, window.innerHeight * 0.32);
      const sectionItems = navItems.filter(
        (item) => item.sectionId && item.sectionId !== "contact",
      );

      let current: string = "/";
      for (const item of sectionItems) {
        const el = item.sectionId ? document.getElementById(item.sectionId) : null;
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.href;
        }
      }
      setActiveHref(current);
    };

    const onScroll = () => {
      raf ||= window.requestAnimationFrame(updateFromScroll);
    };

    const onHashChange = () => {
      const fromHash = getHrefForHash(window.location.hash, pathname);
      if (fromHash) {
        setActiveHref(fromHash);
        clickLockUntilRef.current = performance.now() + 750;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname]);

  // Continuously track the hovered link's position & size while the bar expands (58px -> 74px)
  useEffect(() => {
    if (hoveredIndex === null) return;
    let raf = 0;
    const start = performance.now();
    const track = (now: number) => {
      measureItem(hoveredIndex);
      if (now - start < 380) {
        raf = window.requestAnimationFrame(track);
      }
    };
    raf = window.requestAnimationFrame(track);
    const onResize = () => measureItem(hoveredIndex);
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [hoveredIndex, barHovered, measureItem]);

  useEffect(() => {
    let timer = 0;
    const scheduleGreet = (delayMs: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setCatPlayKey((k) => k + 1);
      }, delayMs);
    };

    if (window.__ocatOnboardingDone) {
      scheduleGreet(260);
    } else {
      const onDone = () => scheduleGreet(220);
      window.addEventListener(ONBOARDING_DONE_EVENT, onDone, { once: true });
      return () => {
        window.removeEventListener(ONBOARDING_DONE_EVENT, onDone);
        window.clearTimeout(timer);
      };
    }

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const toggle = toggleRef.current;
    const media = window.matchMedia(MENU_QUERY);
    const close = () => setOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      // Keep keyboard focus inside the open menu.
      const focusable = menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? [];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    window.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", close);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <header
        className={barHovered ? "site-header is-expanded" : "site-header"}
        data-theme="light"
        ref={ref}
        onMouseEnter={() => setBarHovered(true)}
        onMouseLeave={() => {
          setBarHovered(false);
          handleNavLeave();
        }}
      >
        <div className="site-header__inner">
          <Link
            className="site-header__brand"
            href="/"
            aria-label="OCAT Robotics home"
            onMouseEnter={() => setCatPlayKey((k) => k + 1)}
            onClick={() => handleItemClick(navItems[0])}
          >
            <OcatCatMark className="site-header__cat" playKey={catPlayKey} />
            <Image
              className="site-header__wordmark"
              src="/brand/ocat-wordmark-light.png"
              alt="OCAT Robotics"
              width={242}
              height={119}
              priority
              unoptimized
            />
          </Link>

          <nav
            className={hoveredIndex !== null ? "site-header__nav has-hover" : "site-header__nav"}
            aria-label="Primary navigation"
            ref={navRef}
            onMouseLeave={handleNavLeave}
          >
            <span
              className={[
                "site-header__pill",
                hoveredIndex !== null && pillRect ? "is-visible" : "",
                pillShouldAnimate ? "is-gliding" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden="true"
              style={
                pillRect
                  ? {
                      width: `${pillRect.width}px`,
                      height: `${pillRect.height}px`,
                      transform: `translate3d(${pillRect.left}px, -50%, 0)`,
                    }
                  : undefined
              }
            />

            {navItems.map((item, index) => {
              const isHovered = hoveredIndex === index;
              const isCurrent = activeHref === item.href;
              const linkClass = [
                "site-header__link",
                isHovered ? "is-hovered" : "",
                isCurrent ? "is-current" : "",
              ]
                .filter(Boolean)
                .join(" ");

              if (item.kind === "anchor") {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={linkClass}
                    aria-current={isCurrent ? "location" : undefined}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    onMouseEnter={() => handleItemEnter(index)}
                    onClick={() => handleItemClick(item)}
                    onFocus={() => {
                      setBarHovered(true);
                      handleItemEnter(index);
                    }}
                    onBlur={handleNavLeave}
                  >
                    <span className="site-header__link-label">{item.label}</span>
                  </a>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={linkClass}
                  aria-current={isCurrent ? (item.matchPath ? "page" : "location") : undefined}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  onMouseEnter={() => handleItemEnter(index)}
                  onClick={() => handleItemClick(item)}
                  onFocus={() => {
                    setBarHovered(true);
                    handleItemEnter(index);
                  }}
                  onBlur={handleNavLeave}
                >
                  <span className="site-header__link-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <button
            className="site-header__toggle"
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="site-menu"
            ref={toggleRef}
            onClick={() => setOpen(true)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className={open ? "site-menu is-open" : "site-menu"}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        ref={menuRef}
      >
        <nav className="site-menu__links" aria-label="Menu navigation">
          {navItems.map((item, index) =>
            item.kind === "anchor" ? (
              <a
                key={item.href}
                href={item.href}
                style={{ "--enter-delay": `${80 + index * 50}ms` } as CSSProperties}
                onClick={() => {
                  handleItemClick(item);
                  setOpen(false);
                }}
              >
                {item.label}
              </a>
            ) : (
              <Link
                href={item.href}
                key={item.href}
                style={{ "--enter-delay": `${80 + index * 50}ms` } as CSSProperties}
                onClick={() => {
                  handleItemClick(item);
                  setOpen(false);
                }}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <button
          className="site-menu__close"
          type="button"
          aria-label="Close menu"
          ref={closeRef}
          onClick={() => setOpen(false)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </>
  );
}
