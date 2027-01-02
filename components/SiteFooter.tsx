import Image from "next/image";
import Link from "next/link";
import { FooterContact } from "@/components/FooterContact";

export function SiteFooter({ theme = "light" }: { theme?: "dark" | "light" }) {
  const logoSrc = theme === "dark" ? "/brand/ocat-logo-dark.png" : "/brand/ocat-logo-light.png";

  return (
    <footer className="site-footer" id="contact" data-theme={theme}>
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" aria-label="OCAT Robotics home">
              <Image
                className="site-footer__logo"
                src={logoSrc}
                alt="OCAT Robotics"
                width={72}
                height={91}
                unoptimized
              />
            </Link>
            <p className="site-footer__tagline">Shape the Future of Physical AI with Us.</p>
          </div>
          <nav className="site-footer__nav" aria-label="Footer navigation">
            <h2>Navigation</h2>
            <div className="site-footer__links">
              <Link href="/#about">Vision</Link>
              <Link href="/#robot">Robot</Link>
              <Link href="/panguan">PANGUAN</Link>
              <Link href="/rental">Rental</Link>
              <Link href="/#features">Use Cases</Link>
              <Link href="/#testimonials">Testimonials</Link>
              <Link href="/blog">Blog</Link>
            </div>
          </nav>
          <FooterContact />
        </div>
        <div className="site-footer__bottom">
          <p className="site-footer__legal">2026 OCAT Limited. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
