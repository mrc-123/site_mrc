import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft, ArrowDown, MapPin } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import CTA from "@/componets/sections/CTA";

export const metadata: Metadata = {
  title: "من نحن | مساكن الرفاهية",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "الجودة أولًا", text: "نهتم بالمواد والتنفيذ والتشطيبات، لأن جودة المسكن تبدأ من التفاصيل التي تُرى والتي لا تُرى." },
  { title: "الاستدامة", text: "ننظر إلى عمر المشروع واستخدامه على المدى الطويل، ونسعى إلى تصميم يراعي كفاءة الموارد ومحيطه." },
  { title: "الابتكار", text: "نبحث عن أفكار وحلول عملية تطوّر تجربة السكن وتضيف قيمة إلى كل مساحة." },
  { title: "الشراكة الصادقة", text: "نبني علاقتنا بعملائنا على وضوح المعلومات وحسن التواصل والثقة المتبادلة." },
  { title: "المسؤولية", text: "نتابع مراحل العمل والمواصفات المتفق عليها، ونهتم باستمرار العلاقة بعد التسليم." },
  { title: "الفريق البشري", text: "نؤمن أن وراء كل مشروع أشخاصًا يصنعون الفرق، ونعتني بتطوير خبراتهم وقدراتهم." },
];

export default function AboutPage() {
  return <>
    <section className="about-opening">
      <div className="projects-page-inner">
        <nav className="about-breadcrumb" aria-label="مسار التصفح">
          <Link href="/">الرئيسية</Link><span>/</span><span>من نحن</span>
        </nav>
        <div className="about-opening-grid">
          <div className="about-opening-copy">
            <p className="projects-page-kicker">مساكن الرفاهية / منذ 2010</p>
            <h1>نطوّر العقار.<br /><span>ونعتني بما وراءه.</span></h1>
            <p>حياة تبدأ، وعائلة تستقر، وطموح يجد عنوانه. من هنا تنطلق رؤيتنا في مساكن الرفاهية للتطوير العقاري.</p>
            <a href="#our-story">تعرّف على حكايتنا <ArrowDown size={18} /></a>
          </div>
          <figure className="about-opening-visual">
            <a href={CONTACT.maps.office} target="_blank" rel="noopener noreferrer" className="about-office-map">
              <Image src="/image/masaken-office-dusk.png" alt="واجهة مكتب مساكن الرفاهية عند الغسق" fill preload
                sizes="(max-width: 650px) calc(100vw - 40px), (max-width: 860px) calc(100vw - 64px), (max-width: 1296px) 57vw, 690px"
                className="about-building-photo" />
              <span className="about-office-map-label">
                <MapPin size={17} aria-hidden="true" />
                موقع المكتب على الخرائط
                <ArrowUpLeft size={15} aria-hidden="true" />
              </span>
            </a>
            <figcaption>مكتب مساكن الرفاهية <span>{CONTACT.address.line2} · {CONTACT.address.line3}</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section className="about-story" id="our-story" aria-labelledby="story-title"><div className="projects-page-inner"><div className="about-section-label"><span>01 / حكايتنا</span><span>BUILT ON CARE</span></div><div className="about-story-grid"><div><h2 id="story-title">المبنى له عنوان.<br /><span>والثقة لها حكاية.</span></h2><div className="about-origin"><strong>2010</strong><span>بداية رحلتنا في التطوير العقاري</span></div></div><div className="about-story-text"><p>تأسست مساكن الرفاهية للتطوير العقاري عام 2010م، برؤية تجمع جودة البناء وجمال التصميم، لتقديم حلول سكنية واستثمارية ترتقي بجودة الحياة في المملكة.</p><p>نبدأ بفهم المكان واحتياج الناس، ثم نعمل على التخطيط والتنفيذ والتفاصيل التي تصنع تجربة السكن. نضع علاقة العميل في قلب هذه الرحلة، من أول استفسار إلى ما بعد التسليم.</p><Link href="/projects">تعرّف علينا من خلال مشاريعنا <ArrowUpLeft size={20} /></Link></div></div></div></section>
    <section className="about-purpose" aria-labelledby="purpose-title"><div className="projects-page-inner"><div className="about-section-label"><span>02 / رؤيتنا ورسالتنا</span><span>OUR PURPOSE</span></div><div className="about-purpose-grid"><h2 id="purpose-title">نرى أبعد<br />من <span>حدود المبنى.</span></h2><div><article><span>الرؤية / 01</span><h3>تطوير يرتقي بجودة الحياة.</h3><p>أن نصنع حضورًا مؤثرًا في التطوير العقاري، بمشاريع تجمع جودة البناء والتصميم المدروس والقيمة المستمرة.</p></article><article><span>الرسالة / 02</span><h3>اهتمام يتحوّل إلى مسكن.</h3><p>نطوّر حلولًا سكنية واستثمارية بعناية في اختيار المواقع والتخطيط والتنفيذ، وبعلاقة واضحة ومسؤولة مع عملائنا.</p></article></div></div></div></section>
    <section className="about-values" aria-labelledby="values-title"><div className="projects-page-inner"><div className="about-section-label"><span>03 / ما نؤمن به</span><span>VALUES IN PRACTICE</span></div><div className="about-values-heading"><h2 id="values-title">قيمنا لا تبقى كلمات.<br /><span>تظهر في طريقة عملنا.</span></h2><p>ست قيم نعود إليها في قراراتنا،<br />وفي التفاصيل التي تحمل اسم مساكن.</p></div><div className="about-values-grid">{values.map((value,index) => <article key={value.title}><span>0{index+1}</span><h3>{value.title}</h3><p>{value.text}</p></article>)}</div></div></section>
    <CTA />
  </>;
}
