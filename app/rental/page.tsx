import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/home/Reveal";
import { OrangeAccent } from "@/components/OrangeAccent";
import { PanguanHeroPenguin } from "@/components/panguan/PanguanHeroPenguin";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "../home.css";
import "../panguan/panguan.css";
import "./rental.css";

const RENTAL_SITE_URL = "https://airb.hk/";

export const metadata: Metadata = {
  title: "Robot Rental — PANGUAN",
  description:
    "Rent PANGUAN, OCAT's expressive animatronic penguin robot, for exhibitions, theme parks, elderly care homes, and private occasions. Book directly via our official rental partner airb.hk.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf8f5",
};

const packages = [
  {
    id: "half-day",
    tag: "Half Day · 4 Hours",
    name: "4-Hour Session",
    price: "HK$3,500",
    unit: "/ 4 hours",
    description:
      "Ideal for pop-up activations, campus showcases, private gatherings, and short media appearances.",
    features: [
      "PANGUAN expressive animatronic penguin robot",
      "Auto mode & PS4 controller operation",
      "Local on-device AI interactions — no cloud dependency",
      "Fast booking & scheduling through airb.hk",
    ],
    featured: false,
  },
  {
    id: "full-day",
    tag: "Full Day · Best Value",
    name: "Full-Day Rental",
    price: "HK$5,800",
    unit: "/ full day",
    description:
      "Designed for exhibitions, trade shows, retail booths, theme park activations, and care home visits.",
    features: [
      "PANGUAN expressive animatronic penguin robot",
      "Auto mode & PS4 controller operation",
      "Local on-device AI interactions — zero latency",
      "Fast booking & scheduling through airb.hk",
    ],
    featured: true,
  },
];

const operatingModes = [
  {
    tag: "Mode 01",
    title: "Auto Mode",
    body: "Autonomous, behavior-driven expressions — head tilts, gentle nods, and soft wing flaps that react naturally to human touch and presence.",
  },
  {
    tag: "Mode 02",
    title: "PS4 Controller Mode",
    body: "Direct, real-time operator control with a standard PS4 controller for scripted cues, guided guest encounters, and event performances.",
  },
];

const deployments = [
  {
    title: "Exhibitions & Trade Shows",
    body: "Turn booth traffic into genuine smiles and shareable moments with a lifelike animatronic centerpiece.",
    image: "/home/retail-booth.png",
    imageAlt: "Visitors interacting with PANGUAN at an exhibition booth",
  },
  {
    title: "Theme Parks & Attractions",
    body: "Bring expressive biomimetic storytelling to queues, retail spaces, and educational wildlife zones.",
    image: "/panguan/ocean-park-field-test.jpg",
    imageAlt: "PANGUAN field-tested beside king penguins at Ocean Park Hong Kong",
  },
  {
    title: "Elderly Care & Therapy",
    body: "Offer calm, tactile companionship designed to feel warm, gentle, and reassuring for residents and guests.",
    image: "/panguan/public-hkust.jpg",
    imageAlt: "Child playing with PANGUAN during a public demonstration at HKUST",
  },
  {
    title: "Home & Private Events",
    body: "Welcome PANGUAN for birthdays, family gatherings, and private demonstrations in everyday spaces.",
    image: "/home/panguan-souvenir.jpeg",
    imageAlt: "PANGUAN animatronic penguin wearing a bow tie",
  },
];

function ExternalArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M5 11L11 5M11 5H6M11 5V10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RentalPage() {
  return (
    <main className="home rental" data-nav-theme="light">
      <SiteHeader initialTheme="light" />

      {/* Band 1: Minimalist Studio Hero */}
      <div className="home-band home-band--base">
        <OrangeAccent variant="top-right-arc" immediate />
        <section className="home-section rental-hero">
          <div className="rental-hero__grid">
            <div className="rental-hero__copy">
              <Link className="panguan-backlink" href="/">
                ← Home
              </Link>
              <h1 className="rental-hero__title">Robot Rental</h1>
              <p className="rental-hero__lede">
                PANGUAN rental for your next event, venue, or gathering.
              </p>
              <div className="rental-hero__actions">
                <a
                  className="home-button home-button--prominent"
                  href={RENTAL_SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book on airb.hk
                  <ExternalArrowIcon />
                </a>
                <a className="home-button home-button--ghost" href="#packages">
                  View Packages
                </a>
              </div>
              <p className="rental-hero__note">
                More OCAT robots will be added to the rental fleet in the future.
              </p>
            </div>

            <div className="panguan-hero__figure">
              <div className="panguan-hero__halo" aria-hidden="true" />
              <PanguanHeroPenguin />
              <div className="panguan-hero__shadow" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>

      {/* Band 2: Rental Packages & Operating Modes */}
      <div className="home-band home-band--alt" id="packages">
        <section className="home-section">
          <Reveal className="home-section__intro">
            <p className="home-label">Pricing &amp; Packages</p>
            <h2 className="home-title-lg">
              Simple rates. <span>Ready to deploy.</span>
            </h2>
            <p className="rental-section__subtitle">
              Standard PANGUAN rental options matching our official product one-pager. Reserve
              your dates online via airb.hk.
            </p>
          </Reveal>

          <Reveal className="home-block-wrap">
            <div className="rental-packages">
              {packages.map((pkg) => (
                <article
                  key={pkg.id}
                  className={
                    pkg.featured ? "rental-package rental-package--featured" : "rental-package"
                  }
                >
                  <div className="rental-package__header">
                    <span className="rental-package__tag">{pkg.tag}</span>
                    <h3 className="home-title-sm">{pkg.name}</h3>
                    <div className="rental-package__price-row">
                      <span className="rental-package__price">{pkg.price}</span>
                      <span className="rental-package__unit">{pkg.unit}</span>
                    </div>
                    <p className="rental-package__desc">{pkg.description}</p>
                  </div>

                  <ul className="rental-package__features">
                    {pkg.features.map((feature) => (
                      <li key={feature}>
                        <span className="rental-check" aria-hidden="true">
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 4.5"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    className={
                      pkg.featured
                        ? "home-button home-button--prominent rental-package__cta"
                        : "home-button home-button--ghost rental-package__cta"
                    }
                    href={RENTAL_SITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Book {pkg.name} on airb.hk
                    <ExternalArrowIcon />
                  </a>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal className="home-block-wrap">
            <div className="rental-modes">
              <div className="rental-modes__copy">
                <p className="home-label">Operating Modes</p>
                <h3 className="home-title-md">Two ways to bring PANGUAN to life.</h3>
                <div className="rental-modes__grid">
                  {operatingModes.map((mode) => (
                    <div key={mode.tag} className="rental-mode-card">
                      <span className="rental-mode-card__tag">{mode.tag}</span>
                      <h4 className="home-title-sm">{mode.title}</h4>
                      <p>{mode.body}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rental-modes__media">
                <Image
                  src="/panguan/ps4-controller.png"
                  alt="PS4 controller used for direct operator control of PANGUAN"
                  width={520}
                  height={360}
                  className="rental-modes__image"
                  unoptimized
                />
              </div>
            </div>
          </Reveal>
        </section>
      </div>

      {/* Band 3: Where to Deploy */}
      <div className="home-band home-band--base" id="deployments">
        <OrangeAccent variant="left-bloom" />
        <section className="home-section">
          <Reveal className="home-section__intro">
            <p className="home-label">Use Cases</p>
            <h2 className="home-title-lg">
              One robot. <span>Built for every stage.</span>
            </h2>
          </Reveal>

          <Reveal className="home-block-wrap">
            <div className="rental-deployments">
              {deployments.map((item) => (
                <article key={item.title} className="rental-deploy-card">
                  <div className="rental-deploy-card__media">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 860px) calc(100vw - 48px), 540px"
                    />
                  </div>
                  <div className="rental-deploy-card__body">
                    <h3 className="home-title-sm">{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </section>
      </div>

      {/* Band 4: Official Rental Partner Band (airb.hk) */}
      <div className="home-band home-band--alt home-band--last">
        <section className="home-section home-section--cta">
          <Reveal className="rental-partner-card">
            <div className="rental-partner-card__content">
              <p className="home-label rental-partner-card__label">Official Rental Partner</p>
              <h2 className="home-title-lg">Book PANGUAN through airb.hk.</h2>
              <p className="rental-partner-card__body">
                Our robot rental service is hosted on <strong>airb.hk</strong>, which links directly
                with OCAT Robotics. Head over to check availability and confirm your rental
                booking.
              </p>
              <div className="rental-partner-card__actions">
                <a
                  className="home-button home-button--prominent"
                  href={RENTAL_SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Go to airb.hk
                  <ExternalArrowIcon />
                </a>
                <Link className="home-button home-button--ghost" href="/panguan">
                  Explore PANGUAN Specs
                </Link>
              </div>
              <a
                className="rental-partner-card__url"
                href={RENTAL_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                https://airb.hk/
              </a>
            </div>
          </Reveal>
        </section>
      </div>

      <SiteFooter theme="light" />
    </main>
  );
}
