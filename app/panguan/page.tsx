import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/home/Reveal";
import { OrangeAccent } from "@/components/OrangeAccent";
import { PanguanHeroPenguin } from "@/components/panguan/PanguanHeroPenguin";
import { PanguanOnePager } from "@/components/panguan/PanguanOnePager";
import { PanguanSpecStage } from "@/components/panguan/PanguanSpecStage";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "../home.css";
import "./panguan.css";

export const metadata: Metadata = {
  title: "PANGUAN — Expressive Animatronic Robot",
  description:
    "Discover PANGUAN, OCAT's flagship expressive animatronic home companion robot.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf8f5",
};

export default function PanguanPage() {
  return (
    <main className="home panguan" data-nav-theme="light">
      <SiteHeader initialTheme="light" />

      {/* Band 1: Minimalist Studio Hero */}
      <div className="home-band home-band--base">
        <OrangeAccent variant="top-right-arc" immediate />
        <section className="home-section panguan-hero">
          <div className="panguan-hero__grid">
            <div className="panguan-hero__copy">
              <Link className="panguan-backlink" href="/">
                ← Home
              </Link>
              <h1 className="panguan-hero__title">PANGUAN</h1>
              <p className="panguan-hero__lede">
                Expressive animatronic companion, powered by on-device AI.
              </p>
              <div className="panguan-hero__actions">
                <a className="home-button home-button--prominent" href="#specs">
                  Specifications
                </a>
                <a className="home-button home-button--ghost" href="#demo">
                  Watch Demo
                </a>
                <a className="home-button home-button--ghost" href="#one-pager">
                  Product One-Pager
                </a>
              </div>
            </div>

            <div className="panguan-hero__figure">
              <div className="panguan-hero__halo" aria-hidden="true" />
              <PanguanHeroPenguin />
              <div className="panguan-hero__shadow" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>

      {/* Band 2: Scroll-Revealed Integrated Specifications */}
      <div className="home-band home-band--alt" id="specs">
        <section className="home-section panguan-specs-section">
          <PanguanSpecStage />
        </section>
      </div>

      {/* Band 3: Home Robot Demo Video */}
      <div className="home-band home-band--base" id="demo">
        <OrangeAccent variant="left-bloom" />
        <section className="home-section">
          <Reveal className="home-section__intro">
            <h2 className="home-title-lg">
              At home with PANGUAN.
            </h2>
          </Reveal>
          <Reveal className="home-block-wrap">
            <div className="panguan-demo-frame">
              <video
                className="panguan-demo-video"
                src="/panguan/household-demo.mp4"
                controls
                playsInline
                preload="metadata"
              />
            </div>
          </Reveal>
        </section>
      </div>

      {/* Band 4: Penguin in Public */}
      <div className="home-band home-band--alt" id="public">
        <section className="home-section">
          <Reveal className="home-section__intro">
            <h2 className="home-title-lg">
              Real-world encounters. <span>Designed for delight.</span>
            </h2>
          </Reveal>
          <Reveal className="home-block-wrap">
            <div className="panguan-public-grid">
              <article className="panguan-public-card">
                <div className="panguan-public-card__media">
                  <video
                    src="/panguan/public-touch-head.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    aria-label="PANGUAN responding to gentle head touches"
                  />
                </div>
                <div className="panguan-public-card__body">
                  <h3 className="home-title-sm">Smart Interactions</h3>
                  <p>Responds naturally to gentle head touches and human curiosity.</p>
                </div>
              </article>

              <article className="panguan-public-card">
                <div className="panguan-public-card__media">
                  <Image
                    src="/panguan/public-hkust.jpg"
                    alt="Child playing with PANGUAN at an HKUST showcase"
                    fill
                    sizes="(max-width: 860px) calc(100vw - 48px), 540px"
                  />
                </div>
                <div className="panguan-public-card__body">
                  <h3 className="home-title-sm">Playing at HKUST</h3>
                  <p>Hands-on public demonstrations with visitors on campus at HKUST.</p>
                </div>
              </article>
            </div>
          </Reveal>
        </section>
      </div>

      {/* Band 5: Product One-Pager / Sell Sheet */}
      <div className="home-band home-band--base" id="one-pager">
        <OrangeAccent variant="right-ring" />
        <section className="home-section">
          <Reveal className="home-section__intro">
            <p className="home-label">Product One-Pager</p>
            <h2 className="home-title-lg">
              Specs &amp; rentals at a glance.
            </h2>
            <p className="panguan-onepager__subtitle">
              One robot built for both worlds — deploy PANGUAN at exhibitions, theme parks, and
              elderly care homes, or welcome it into everyday home life.
            </p>
          </Reveal>
          <Reveal className="home-block-wrap">
            <PanguanOnePager />
          </Reveal>
        </section>
      </div>

      {/* Band 6: Minimalist Footer CTA */}
      <div className="home-band home-band--alt home-band--last">
        <section className="home-section home-section--cta">
          <Reveal className="home-cta panguan-cta">
            <Image
              src="/panguan/ocean-park-field-test.jpg"
              alt="PANGUAN remotely operated beside king penguins during an Ocean Park Hong Kong field test"
              fill
              sizes="(max-width: 1199px) calc(100vw - 48px), 1120px"
            />
            <div className="home-cta__content panguan-cta__content">
              <h2 className="home-title-lg">Field-tested with Ocean Park Hong Kong.</h2>
              <div className="panguan-cta__actions">
                <Link className="home-button home-button--prominent" href="/blog/panguan-ocean-park">
                  Ocean Park Field Notes
                </Link>
                <Link className="home-button home-button--ghost" href="/#features">
                  Other Use Cases
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>

      <SiteFooter theme="light" />
    </main>
  );
}
