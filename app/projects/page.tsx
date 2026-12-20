import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, ChevronLeft } from "lucide-react";
import ProjectListClient from "@/componets/sections/ProjectListClient";
import { getAllProjects } from "@/lib/data/projectsSupabase";
import { CONTACT } from "@/lib/contact";
import styles from "./projects.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مشاريعنا | مساكن الرفاهية",
  description: "تصفّح مشاريع مساكن الرفاهية حسب الموقع وحالة المشروع.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getAllProjects().catch(() => null);

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.intro}>
          <nav className={styles.breadcrumb} aria-label="مسار الصفحة">
            <Link href="/">الرئيسية</Link><ChevronLeft size={13} aria-hidden="true" /><span aria-current="page">المشاريع</span>
          </nav>
          <h1>مشاريعنا العقارية</h1>
          <p>تصفّح مشاريع مساكن الرفاهية، واختر الموقع وحالة المشروع التي تناسبك.</p>
        </header>

        <section id="projects-collection" aria-label="مشاريع مساكن" className={styles.collection}>
          {projects ? <ProjectListClient allProjects={projects} /> : (
            <div className={styles.empty}>
              <h2>تعذّر تحميل المشاريع حاليًا</h2>
              <Link href="/projects">أعد المحاولة</Link>
            </div>
          )}
        </section>

        <section className={styles.contact} aria-labelledby="projects-contact-title">
          <div>
            <h2 id="projects-contact-title">عندك استفسار عن مشروع؟</h2>
            <p>تواصل مع المبيعات لمعرفة تفاصيل الوحدات وترتيب المعاينة.</p>
          </div>
          <a href={CONTACT.whatsapp.sales} target="_blank" rel="noopener noreferrer" className={styles.primary}>
            تواصل عبر واتساب <ArrowUpLeft size={16} aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
}
