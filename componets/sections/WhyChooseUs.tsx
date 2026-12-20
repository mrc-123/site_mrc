"use client";

import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import type { BuildingModelConfig } from "@/lib/types/building-model";
import ArchitectureModel, { createProjectModelFloors } from "./ArchitectureModel";
import styles from "@/app/home.module.css";

export default function WhyChooseUs({ project, model, floorsCount, roofUnits }: {
  project: { id: string; title: string };
  model: BuildingModelConfig;
  floorsCount: number;
  roofUnits: number;
}) {
  return (
    <section className={styles.modelSection} aria-labelledby="home-model-title">
      <div className={`${styles.shell} ${styles.modelInner}`}>
        <div className={styles.modelCopy}>
          <p>{project.title}</p>
          <h2 id="home-model-title">استكشف المبنى من كل زاوية</h2>
          <Link className={styles.heroButton} href={`/projects/${encodeURIComponent(project.id)}#building`}>
            افتح المجسم التفاعلي <ArrowUpLeft size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className={`difference-stage ${styles.modelStage}`}>
          <div className="difference-stage-grid" aria-hidden="true" />
          <ArchitectureModel view={0} selectedApartment={null} showUnitLabels={false}
            floors={createProjectModelFloors(model.layout, floorsCount, roofUnits)}
            streetDirection={model.streetDirection} sideStreet={model.sideStreet} />
          <p className="difference-drag-hint">اسحب لتدوير المجسم</p>
        </div>
      </div>
    </section>
  );
}
