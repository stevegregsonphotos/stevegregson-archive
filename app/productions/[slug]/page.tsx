import type { Metadata } from "next";
import {
  notFound,
  permanentRedirect,
} from "next/navigation";

import ProductionContent from "../../../components/ProductionContent";
import ProtectedProduction from "../../../components/ProtectedProduction";
import { getProductionImageUrl } from "../../../lib/production-image-url";
import { getNextProductionFromData } from "../../../lib/productions-repository";
import {
  getCachedDirectory,
  getCachedProductionIndex,
  getCachedProductionAccessSummary,
  getCachedProductionSlugRedirect,
  getCachedPublicProduction,
  getCachedPublicProductionNavigation,
} from "../../../lib/public-data-cache";
import {
  getDirectoryData,
  MIN_VENUE_PRODUCTIONS,
  splitCreditNames,
} from "../../../lib/people-directory";
import { canonicalVenue } from "../../../lib/venues";
import { serviceLinkFor } from "../../../lib/sectors";

export const revalidate = false; // Rebuilt only when Backstage changes something (on-demand revalidation).

/*
 * Build every production page while the site is being published, in one
 * go, instead of one at a time as visitors and search robots arrive (each
 * of which used to wake the database). New productions published later
 * are still built on their first visit.
 */
export async function generateStaticParams() {
  try {
    const index = await getCachedProductionIndex();
    return index.map(({ slug }) => ({ slug }));
  } catch (error) {
    console.error("Production pages could not be listed for prebuilding:", error);
    return [];
  }
}

type ProductionPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function sameText(a: string | null | undefined, b: string | null | undefined) {
  return (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();
}

/*
 * When the same show was photographed at the same venue more than once,
 * the page titles would otherwise be identical. In that case only, add the
 * year to the title — or the month and year if both were in the same year.
 */
async function distinguishedProductionTitle(production: {
  slug: string;
  title: string;
  venue: string;
  month?: number | null;
  year?: number | null;
}): Promise<string> {
  let index: Awaited<ReturnType<typeof getCachedProductionIndex>>;
  try {
    index = await getCachedProductionIndex();
  } catch {
    return production.title;
  }

  const twins = index.filter(
    (entry) =>
      entry.slug !== production.slug &&
      sameText(entry.title, production.title) &&
      sameText(entry.venue, production.venue),
  );

  if (twins.length === 0 || !production.year) {
    return production.title;
  }

  const sameYear = twins.some((entry) => entry.year === production.year);
  const ownMonth =
    production.month ??
    index.find((entry) => entry.slug === production.slug)?.month ??
    null;
  const month =
    ownMonth && ownMonth >= 1 && ownMonth <= 12
      ? MONTH_NAMES[ownMonth - 1]
      : null;

  if (sameYear && month) {
    return `${production.title} (${month} ${production.year})`;
  }

  return `${production.title} (${production.year})`;
}

/*
 * Some venues were typed with their full street address ("…, 14 Bath Road,
 * Chiswick, London W4 1LY"), which made Google page titles very long. For
 * the title and description only, stop at the first part that starts with
 * a house number or is a postcode. Tour listings (several venues split by
 * ";") are left as they are.
 */
function shortVenue(venue: string): string {
  if (!venue || venue.includes(";")) {
    return venue;
  }

  const parts = venue
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const cut = parts.findIndex(
    (part, index) =>
      index > 0 &&
      (/^\d/.test(part) ||
        /^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(part)),
  );

  return cut === -1 ? venue : parts.slice(0, cut).join(", ");
}

export async function generateMetadata({
  params,
}: ProductionPageProps): Promise<Metadata> {
  const { slug } = await params;

  const production =
    await getCachedProductionAccessSummary(
      slug,
    );

  if (!production) {
    return {
      title: "Production not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  if (production.access === "password") {
    return {
      title: production.title,
      robots: {
        index: false,
        follow: false,
        noarchive: true,
      },
    };
  }

  const canonicalPath =
    `/productions/${production.slug}`;

  const title =
    `${await distinguishedProductionTitle(production)} — Theatre Photography at ${shortVenue(production.venue)}`;

  const description =
    `${production.title} at ${shortVenue(production.venue)} (${production.year}), photographed by London theatre photographer Steve Gregson. Production photography, cast and creative credits.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: canonicalPath,
      title,
      description,
      images: [
        {
          url: getProductionImageUrl(
            production.slug,
            production.hero,
          ),
          alt: production.heroAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        getProductionImageUrl(
          production.slug,
          production.hero,
        ),
      ],
    },
  };
}

export default async function ProductionPage({
  params,
}: ProductionPageProps) {
  const { slug } = await params;

  const production =
    await getCachedPublicProduction(slug);

  if (!production) {
    const redirectSlug =
      await getCachedProductionSlugRedirect(
        slug,
      );

    if (redirectSlug) {
      permanentRedirect(
        `/productions/${redirectSlug}`,
      );
    }

    notFound();
  }

  if (
    production.access === "password"
  ) {
    return (
      <ProtectedProduction
        slug={production.slug}
        title={production.title}
        venue={production.venue}
        year={production.year}
        hero={
          production.showHeroWhenLocked
            ? production.hero
            : undefined
        }
        heroAlt={
          production.showHeroWhenLocked
            ? production.heroAlt
            : undefined
        }
      />
    );
  }

  const [
    navigation,
    directory,
    peopleDirectory,
  ] = await Promise.all([
    getCachedPublicProductionNavigation(),
    getCachedDirectory(),
    getDirectoryData(),
  ]);

  const personSlugs: Record<string, string> = {};
  production.credits.forEach((credit) => {
    splitCreditNames(credit.name).forEach((name) => {
      const personSlug = peopleDirectory.slugForName(name);
      if (personSlug) personSlugs[name] = personSlug;
    });
  });

  const venue = canonicalVenue(production.venue);
  const venueSlug = venue && peopleDirectory.venues.some(
    (item) => item.slug === venue.slug && item.productions.length >= MIN_VENUE_PRODUCTIONS,
  )
    ? venue.slug
    : undefined;

  const nextProduction =
    getNextProductionFromData(
      navigation,
      production.slug,
    );

  return (
    <ProductionContent
      production={production}
      directory={directory}
      nextProduction={nextProduction}
      personSlugs={personSlugs}
      venueSlug={venueSlug}
      serviceLink={serviceLinkFor(production)}
    />
  );
}
