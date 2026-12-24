import { HeroSection } from "@/components/hero/HeroSection";
import { IntroSection } from "@/components/home/IntroSection";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";
import { ScheduleTimeline } from "@/components/home/ScheduleTimeline";
import { CulturalSportsShowcase } from "@/components/home/CulturalSportsShowcase";
import { InstitutionalSection } from "@/components/home/InstitutionalSection";
import { SponsorsSection } from "@/components/home/SponsorsSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import {
  getCategories,
  getCoordinators,
  getFestivalEvents,
  getFestivalSchedules,
  getSponsors,
} from "@/features/events/repository";
import { SITE_CONFIG } from "@/config/site";

export const revalidate = 120;

export default async function HomePage() {
  const [{ events }, schedules] = await Promise.all([
    getFestivalEvents(),
    getFestivalSchedules(),
  ]);
  const categories = getCategories();
  const coordinators = getCoordinators();
  const allSponsors = getSponsors();
  const sponsors = allSponsors.filter((s) => s.displayGroup === "sponsor");
  const associations = allSponsors.filter((s) => s.displayGroup === "association");

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.subtitle,
    startDate: SITE_CONFIG.dates.startIso,
    endDate: SITE_CONFIG.dates.endIso,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: `${SITE_CONFIG.institution.name} (Autonomous)`,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Kotappakonda Road, Yellamanda (Post)",
        addressLocality: "Narasaraopet",
        addressRegion: "Andhra Pradesh",
        postalCode: "522601",
        addressCountry: "IN",
      },
    },
    organizer: {
      "@type": "CollegeOrUniversity",
      name: SITE_CONFIG.institution.name,
      url: SITE_CONFIG.institution.website,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <HeroSection />
      <IntroSection />
      <CategoryShowcase categories={categories} />
      <FeaturedEventsSection events={events} />
      <ScheduleTimeline items={schedules} />
      <CulturalSportsShowcase />
      <InstitutionalSection coordinators={coordinators} associations={associations} />
      <SponsorsSection sponsors={sponsors} />
      <FinalCtaSection />
    </>
  );
}
