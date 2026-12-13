import { getTranslations } from "next-intl/server";

import { LandingCta } from "@/components/landing/landing-cta";
import { LandingMapStill } from "@/components/landing/landing-map-still";
import { TripExperience } from "@/components/trip/trip-experience";
import { siteUrl, siteJsonLd } from "@/lib/http";
import { SAMPLE_TRIP } from "@/lib/trip";

/**
 * The landing: the immersive demo experience with the sample trip, plus a
 * floating CTA card into every journey (AI chat, manual editor, My Maps).
 * The map shows as a still until the visitor first interacts, keeping the
 * map engine out of the first seconds on phones.
 */
export default async function Home() {
  const t = await getTranslations();
  const jsonLd = siteJsonLd({
    name: t("Common.appName"),
    alternateName: t("Metadata.alternateName", { appName: t("Common.appName") }),
    description: t("Metadata.description"),
    url: siteUrl().toString(),
  });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <TripExperience
        trip={SAMPLE_TRIP}
        cta={<LandingCta />}
        mapStill={<LandingMapStill />}
      />
    </>
  );
}
