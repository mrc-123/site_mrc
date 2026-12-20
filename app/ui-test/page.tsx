import Button from "@/componets/ui/Button";
import Card from "@/componets/ui/Card";
import { Building2 } from "lucide-react";
import StatCard from "@/componets/ui/StatCard";
import ProjectCard from "@/componets/ui/ProjectCard";
export default function UITestPage() {
  return (
<main className="min-h-screen bg-[var(--background)] px-6 py-12 text-[var(--foreground)]">
          <div className="mx-auto max-w-7xl">
        <div className="mb-12 border-b border-slate-200 pb-8">
          <p className="mb-2 text-sm font-medium text-blue-600">
            Masaken Design System
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            UI Test Page
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            هذه الصفحة لتجربة الثيم، الأزرار، الخطوط، البطاقات والأقسام.
          </p>
        </div>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold">
            Components Playground
          </h2>

          <div className="min-h-64 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8">
            سنضع القطع هنا.

            <div>
                <Button color="navy">Button</Button>
                <Button color="blue">Button</Button>
                <Button color="lightBlue">Button</Button>
                <Button color="darkBlue">Button</Button>
           <h2 className="section-title">
           نبني <span className="text-[var(--accent)]">قـيمة</span> تدوم
           </h2>
         <Card icon={Building2}>
  <p className="mb-2 text-sm text-[var(--accent)]">
    مشروع سكني
  </p>

  <h3 className="card-title">
    مساكن 123
  </h3>

  <p className="body-text mt-3">
    تصميم حديث، موقع مميز، وتفاصيل مدروسة لتجربة سكنية أفضل.
  </p>
</Card>

<StatCard
  value={18}
  label="مشروع عقاري"
  icon="building"
/>

<ProjectCard
  title="مساكن 123"
  location="جدة، حي النزهة"
  image="/image/5.jpeg"
  status="متاح"
/>
            </div>
          </div>
          
        </section>
      </div>
    </main>
  );
}