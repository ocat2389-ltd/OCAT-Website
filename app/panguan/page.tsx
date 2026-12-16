import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/home/Reveal";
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
  themeColor: "#0a0a0a",
};

export default function PanguanPage() {
  return (
    <main className="home panguan" data-nav-theme="dark">
      <SiteHeader initialTheme="dark" />

      {/* Band 1: Minimalist Studio Hero */}
      <div className="home-band home-band--base">
        <section className="home-section panguan-hero">
          <div className="panguan-hero__grid">
            <div className="panguan-hero__copy">
              <Link className="panguan-backlink" href="/">
                ← Home
              </Link>
              <p className="home-label">OCAT Flagship Robot</p>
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
              </div>
            </div>

            <div className="panguan-hero__figure">
              <div className="panguan-hero__halo" aria-hidden="true" />
              <Image
                src="/panguan/panguan-cutout.png"
                alt="PANGUAN expressive animatronic robot"
                width={768}
                height={1024}
                priority
                sizes="(max-width: 809px) 320px, 500px"
              />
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
        <section className="home-section">
          <Reveal className="home-section__intro">
            <p className="home-label">Home Companion</p>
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

      {/* Band 4: Minimalist Footer CTA */}
      <div className="home-band home-band--alt home-band--last">
        <section className="home-section home-section--cta">
          <Reveal className="home-cta panguan-cta">
            <Image
              src="/home/cta-skeleton.jpeg"
              alt=""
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

      <SiteFooter theme="dark" />
    </main>
  );
}
