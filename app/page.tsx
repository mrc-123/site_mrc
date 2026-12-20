import type { Metadata } from "next";
import { Suspense } from "react";
import HeroSection from "@/componets/horizon-home/HeroSection";
import PropertySearchPanel from "@/componets/horizon-home/PropertySearchPanel";
import FeaturedApartments from "@/componets/horizon-home/FeaturedApartments";
import ServicesFeature from "@/componets/horizon-home/ServicesFeature";
import InvestmentSection from "@/componets/horizon-home/InvestmentSection";
import SmartSelectionBanner from "@/componets/horizon-home/SmartSelectionBanner";
import AgentsSection from "@/componets/horizon-home/AgentsSection";
import TrustTestimonialsSection from "@/componets/horizon-home/TrustTestimonialsSection";
import JournalSection from "@/componets/horizon-home/JournalSection";
import FinalCtaSection from "@/componets/horizon-home/FinalCtaSection";
import { getAllActiveOffers } from "@/lib/data/offersSupabase";
import { getAllProjects } from "@/lib/data/projectsSupabase";
import { getCommercialStatus, getConstructionStatus, getProjectCombinedStatusText } from "@/lib/types/project";
import "./horizon-home.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

async function PortfolioSections() {
  const [records, offers] = await Promise.all([
    getAllProjects().catch(() => null),
    getAllActiveOffers().catch(() => []),
  ]);
  const projects = (records ?? []).map((project) => ({
    id: String(project.id),
    title: project.title,
    location: project.locationText,
    city: project.city?.trim() || "",
    cover: project.coverImageUrl,
    status: getProjectCombinedStatusText(project),
    commercial: getCommercialStatus(project),
    construction: getConstructionStatus(project),
    floors: project.floorsCount,
    units: project.totalUnits,
  }));

  return (
    <>
      <PropertySearchPanel projects={projects} unavailable={records === null} />
      <Suspense fallback={null}>
        <FeaturedApartments projects={records} />
      </Suspense>
      <ServicesFeature />
      <InvestmentSection projects={projects} offer={offers[0]?.title} />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="horizon-home w-full">
      <HeroSection />
      <Suspense fallback={<div className="container-custom py-10 text-sm text-[#595959]" role="status">جارٍ تحميل المشاريع…</div>}>
        <PortfolioSections />
      </Suspense>
      <SmartSelectionBanner />
      <AgentsSection />
      <TrustTestimonialsSection />
      <JournalSection />
      <FinalCtaSection />
    </div>
  );
}
