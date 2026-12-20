import Link from "next/link";
import { ArrowUpLeft, Building2, Compass, Layers } from "lucide-react";
import PortfolioImage from "./PortfolioImage";
import { getSpecificPhoto } from "@/lib/images";

export type ProjectPreview = {
  id: string;
  title: string;
  location: string;
  cover?: string;
  status: string;
  floors: number;
  units: number;
  orientation?: string;
};

export { getSpecificPhoto as getProjectPhoto };

export default function ProjectPreviewCard({ project }: { project: ProjectPreview }) {
  return (
    <article className="h-full">
      <Link href={`/projects/${encodeURIComponent(project.id)}`}
        className="group flex h-full flex-col rounded-xl border border-transparent p-1.5 -m-1.5 transition-colors hover:border-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]">
        <div className="relative isolate grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-lg bg-[#f3f3f1]">
          <PortfolioImage src={project.cover} title="" featured={false} />
          <span className="absolute top-3 start-3 max-w-[calc(100%-1.5rem)] rounded-md bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#111] shadow-sm">{project.status}</span>
        </div>
        <div className="flex flex-1 flex-col px-1 pt-3.5 pb-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="m-0 text-lg font-bold leading-snug text-[#111]">{project.title}</h3>
              {project.location && <p className="mt-1 text-[13px] leading-relaxed text-[#595959]">{project.location}</p>}
            </div>
            <ArrowUpLeft size={17} className="mt-1 shrink-0 text-[#595959] transition-transform group-hover:-translate-y-0.5 group-hover:-translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
          </div>
          {(project.units > 0 || project.floors > 0 || project.orientation) && (
            <div className="mt-auto pt-3">
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#ededeb] pt-2.5 text-[12px] text-[#555]">
                {project.units > 0 && <span className="inline-flex items-center gap-1.5"><Building2 size={14} aria-hidden="true" />{project.units} وحدة</span>}
                {project.floors > 0 && <span className="inline-flex items-center gap-1.5"><Layers size={14} aria-hidden="true" />الأدوار: {project.floors}</span>}
                {project.orientation && <span className="inline-flex items-center gap-1.5"><Compass size={14} aria-hidden="true" />{project.orientation}</span>}
              </div>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
