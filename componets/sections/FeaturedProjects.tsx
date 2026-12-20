import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { getAllProjects } from "@/lib/data/projectsSupabase";
import { getAllActiveOffers } from "@/lib/data/offersSupabase";
import { getProjectCombinedStatusText } from "@/lib/types/project";
import { getSpecificPhoto } from "@/lib/images";
import { hasValidModelDimensions } from "@/lib/types/building-model";
import FeaturedProjectCards from "./FeaturedProjectCards";
import WhyChooseUs from "./WhyChooseUs";
import styles from "@/app/home.module.css";

export default async function FeaturedProjects() {
  const [projects, offers] = await Promise.all([
    getAllProjects(12).catch(() => null),
    getAllActiveOffers().catch(() => []),
  ]);
  const photographed = projects?.filter((project) => getSpecificPhoto(project.coverImageUrl)) ?? [];
  const featured = (photographed.length > 0 ? photographed : projects ?? []).slice(0, 8);
  const offer = offers[0];
  const modelProject = projects?.find((project) => project.buildingModel && hasValidModelDimensions(
    project.buildingModel, project.floorsCount, project.unitsPerFloor, project.hasRoofFloor ? project.roofUnits : 0,
  ));

  return (
    <>
      <section id="home-projects" className={styles.projects} aria-labelledby="home-projects-title">
          {featured.length > 0 ? (
            <FeaturedProjectCards projects={featured.map((project) => ({
              id: project.id,
              title: project.title,
              location: project.locationText,
              cover: photographed.length > 0 ? project.coverImageUrl : undefined,
              status: getProjectCombinedStatusText(project),
            }))} />
          ) : (
            <div className={styles.shell}>
              <h2 id="home-projects-title">مشاريع مساكن</h2>
              <p className={styles.empty}>{projects ? "تُعرض المشاريع الجديدة هنا عند طرحها." : "تعذّر تحميل المشاريع حاليًا."}</p>
              <Link href="/projects" className={styles.outlineLink}>كل المشاريع <ArrowUpLeft size={17} aria-hidden="true" /></Link>
            </div>
          )}

          {offer && (
            <Link href="/offers" className={`${styles.shell} ${styles.offer}`}>
              <div><small>العروض الحالية</small><strong>{offer.title}</strong></div>
              <ArrowUpLeft size={20} aria-hidden="true" />
            </Link>
          )}
      </section>
      {modelProject?.buildingModel && (
        <WhyChooseUs
          project={{ id: modelProject.id, title: modelProject.title }}
          model={modelProject.buildingModel}
          floorsCount={modelProject.floorsCount}
          roofUnits={modelProject.hasRoofFloor ? modelProject.roofUnits : 0}
        />
      )}
    </>
  );
}
