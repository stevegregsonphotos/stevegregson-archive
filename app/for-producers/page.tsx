import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import "../directory.css";
import PhotoLicenseJsonLd from "../../components/PhotoLicenseJsonLd";
import "../services.css";
import {
  breadcrumbJsonLd,
  JsonLd,
  NameRow,
  ProductionCard,
} from "../../components/directory/DirectoryParts";
import {
  faqJsonLd,
  listSentence,
  Questions,
  serviceJsonLd,
  type Question,
} from "../../components/services/ServiceParts";
import { getProductionImageUrl } from "../../lib/production-image-url";
import { productionCountLabel } from "../../lib/people-directory";
import { getCachedSelectedWork } from "../../lib/public-data-cache";
import { getSelectedWorkDisplayUrl } from "../../lib/selected-work-image-url";
import type { SelectedWorkData } from "../../lib/selected-work-repository";
import { getSectorData } from "../../lib/sectors";

export const revalidate = false; // Rebuilt only when Backstage changes something (on-demand revalidation).

const PAGE_URL = "/for-producers";
const TITLE = "Theatre Photography for Producers";
const DESCRIPTION =
  "Production, rehearsal and campaign photography for theatre producers, venues and marketing teams by award-winning London theatre photographer Steve Gregson: press images within 24 hours and the full set in under five days.";

/** The Selected Work photograph behind the title. */
const HERO_IMAGE = "top-hatted-performer-raises-arms-red-stage-lights-art-deco-set";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { type: "website", url: PAGE_URL, title: `${TITLE} | Steve Gregson`, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: `${TITLE} | Steve Gregson`, description: DESCRIPTION },
};

const QUESTIONS: Question[] = [
  {
    question: "How quickly can we have press images?",
    answer: (
      <p>
        A press selection can be ready within 24 hours of the dress rehearsal when
        agreed in advance, in time for reviews, listings and social media. The full
        edited set follows within five working days, and it’s usually much sooner.
      </p>
    ),
    answerText:
      "A press selection can be ready within 24 hours when agreed in advance. The full edited set follows within five working days, usually much sooner.",
  },
  {
    question: "Will photography disrupt the dress rehearsal?",
    answer: (
      <p>
        No. I always shoot with a silent shutter and work discreetly around the
        company. Over 25 years working in theatre means I know when to move and when
        to stay still.
      </p>
    ),
    answerText:
      "No. Steve always shoots with a silent shutter and works discreetly around the company.",
  },
  {
    question: "Can you photograph a double-cast show?",
    answer: (
      <p>
        Yes. I regularly photograph double-cast productions, and we plan the coverage
        together so that every cast is represented.
      </p>
    ),
    answerText:
      "Yes. Steve regularly photographs double-cast productions, with coverage planned so every cast is represented.",
  },
  {
    question: "Can you shoot the campaign before rehearsals start?",
    answer: (
      <p>
        Yes. Campaign and key-art shoots can be planned with your designer, so the
        photographs are made for the poster, the website and paid adverts. See{" "}
        <Link href="/marketing-pr">marketing &amp; PR photography</Link>.
      </p>
    ),
  },
  {
    question: "How much does it cost?",
    answer: (
      <p>
        Every production is quoted individually, on a sliding scale according to the
        scale of the show and the licence you need. Send me your dates for a quote,
        and read <Link href="/commissions">how a commission works</Link>.
      </p>
    ),
    answerText:
      "Every production is quoted individually, on a sliding scale according to the scale of the show and the licence required.",
  },
];

export default async function ForProducersPage() {
  const [{ theatres }, portfolio] = await Promise.all([
    getSectorData(),
    getCachedSelectedWork().catch(() => ({ production: [], rehearsal: [], campaign: [] }) as SelectedWorkData),
  ]);
  const { productions, venues } = theatres;

  if (productions.length === 0) {
    return null;
  }

  const [feature] = productions;
  const heroImage = portfolio.production?.find(
    (image) => image.filename.replace(/\.[a-z0-9]+$/i, "") === HERO_IMAGE,
  );
  const hero = heroImage
    ? { src: getSelectedWorkDisplayUrl("production", heroImage.filename), alt: heroImage.alt }
    : { src: getProductionImageUrl(feature.slug, feature.hero), alt: feature.heroAlt || feature.title };
  const topVenues = venues.slice(0, 4).map((venue) => venue.name);
  const crumbs = [
    { name: "Commissions", href: "/commissions" },
    { name: "Producers", href: PAGE_URL },
  ];

  return (
    <main className="dir-page svc-page">
      <PhotoLicenseJsonLd
        pagePath={PAGE_URL}
        photos={[
          hero,
          ...productions.slice(0, 13).map((production) => ({
            src: getProductionImageUrl(production.slug, production.hero),
            alt: production.heroAlt || production.title,
          })),
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            serviceJsonLd({
              url: PAGE_URL,
              name: TITLE,
              serviceType: "Theatre production photography",
              description: DESCRIPTION,
            }),
            breadcrumbJsonLd(crumbs),
            ...[faqJsonLd(QUESTIONS, PAGE_URL)].filter(Boolean),
          ],
        }}
      />

      <section className="svc-hero">
        <Image className="svc-hero-image" src={hero.src} alt={hero.alt} fill priority sizes="100vw" />
        <div className="svc-hero-copy svc-hero-copy--long">
          <p className="dir-eyebrow">For producers, theatres &amp; marketing teams</p>
          <h1>Photography that sells the show.</h1>
          <p className="dir-lead">
            Press-ready images the day after your dress, campaign photographs made for
            the poster, and a record of the production your company will keep for
            years. Silent shutter, no disruption to the rehearsal.
          </p>
          <div className="svc-hero-actions">
            <Link className="dir-button" href="/contact">
              Check a date →
            </Link>
            <Link className="dir-label" href="/archive">
              See 500+ productions
            </Link>
          </div>
        </div>
      </section>

      <div className="dir-wrap">
        <dl className="dir-stats svc-first-section">
          <div>
            <dt>Productions photographed</dt>
            <dd>500+</dd>
          </div>
          <div>
            <dt>To your press pack</dt>
            <dd>24 hrs</dd>
          </div>
          <div>
            <dt>To the full edited set</dt>
            <dd>&lt; 5 days</dd>
          </div>
          <div>
            <dt>Years working in theatre</dt>
            <dd>25+</dd>
          </div>
        </dl>

        <ul className="svc-points">
          <li>
            <p className="dir-label">Rehearsal</p>
            <h2>Early images for announcements</h2>
            <p>
              Rehearsal-room photography for casting news, social media and the
              programme, long before the set is built.
            </p>
          </li>
          <li>
            <p className="dir-label">Campaign &amp; key art</p>
            <h2>Made for the poster</h2>
            <p>
              Campaign shoots planned with your designer’s layout in mind, ready for
              print, the website and paid adverts.
            </p>
          </li>
          <li>
            <p className="dir-label">Production</p>
            <h2>Press picks first</h2>
            <p>
              Dress-rehearsal coverage, double casts included, with the press
              selection delivered first and the full set close behind.
            </p>
          </li>
        </ul>

        <Link className="dir-feature" href={`/productions/${feature.slug}`}>
          <Image
            src={getProductionImageUrl(feature.slug, feature.hero)}
            alt={feature.heroAlt || feature.title}
            fill
            sizes="(max-width: 1600px) 88vw, 1400px"
          />
          <span className="dir-feature-caption">
            <span>
              <span className="dir-label">Most recent</span>
              <h2>{feature.title}</h2>
              <span className="dir-card-meta">{feature.venue}</span>
            </span>
            <span className="dir-label">View production →</span>
          </span>
        </Link>

        <div className="dir-two-col">
          <section className="dir-list" aria-labelledby="venues-heading">
            <div className="dir-list-heading">
              <h2 className="dir-label" id="venues-heading">Theatres photographed</h2>
            </div>
            <p className="dir-row-meta" style={{ margin: "0 0 1.2rem", lineHeight: 1.6 }}>
              Including {listSentence(topVenues)}.
            </p>
            <ul>
              {venues.slice(0, 24).map((venue) =>
                venue.slug ? (
                  <NameRow
                    key={venue.name}
                    href={`/venues/${venue.slug}`}
                    name={venue.name}
                    meta={productionCountLabel(venue.count)}
                  />
                ) : (
                  <li key={venue.name} className="dir-row">
                    <span className="dir-row-name">{venue.name}</span>
                    <span className="dir-row-meta">{productionCountLabel(venue.count)}</span>
                  </li>
                ),
              )}
            </ul>
          </section>

          <section aria-labelledby="questions-heading">
            <div className="dir-list-heading">
              <h2 className="dir-label" id="questions-heading">Questions producers ask</h2>
            </div>
            <Questions items={QUESTIONS} />
          </section>
        </div>

        <section className="dir-section" aria-labelledby="productions-heading">
          <div className="dir-section-head">
            <h2 id="productions-heading">Recent productions</h2>
            <Link className="dir-label" href="/archive">
              Full archive →
            </Link>
          </div>
          <ul className="dir-cards">
            {productions.slice(1, 13).map((production) => (
              <ProductionCard
                key={production.slug}
                production={production}
                meta={production.venue}
              />
            ))}
          </ul>
        </section>

        <section className="dir-cta">
          <div>
            <h2>Opening soon?</h2>
            <p>
              Send me your dates and venue and I’ll come back with availability and a
              quote. You can also read <Link href="/commissions">how a commission works</Link>.
            </p>
          </div>
          <Link className="dir-button" href="/contact">
            Check a date →
          </Link>
        </section>
      </div>
    </main>
  );
}
