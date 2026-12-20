import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";

const supportingStats = [
  { value: "1,200", suffix: "+", label: "وحدة سكنية تم بيعها", index: "02" },
  { value: "7", suffix: "", label: "مدن تغطيها مشاريعنا", index: "03" },
  { value: "98", suffix: "%", label: "نسبة رضا العملاء", index: "04" },
];

export default function Stats() {
  return (
    <section className="estate-stats" aria-labelledby="estate-stats-title">
      <div className="estate-stats-inner">
        <div className="estate-stats-heading">
          <p className="estate-stats-kicker"><span>01 / أثرنا بالأرقام</span><span>MASAKEN IN NUMBERS</span></p>
          <div className="estate-stats-intro">
            <h2 id="estate-stats-title">ما نبنيه اليوم،<br /><span>يصبح حياةً غدًا.</span></h2>
            <div><p>خلف كل مشروع تفاصيل نهتم بها، وخلف كل باب بداية جديدة. هذا هو الأثر الذي نعمل من أجله.</p><Link href="/about">تعرّف على مساكن <ArrowUpLeft size={19} /></Link></div>
          </div>
        </div>
        <div className="estate-stats-layout">
          <div className="estate-stats-feature">
            <span className="estate-stats-feature-label">01 / من الرؤية إلى الواقع</span>
            <div className="estate-stats-feature-number" dir="ltr"><span>800</span><sup>+</sup></div>
            <div className="estate-stats-feature-footer"><h3>مشروع عقاري مكتمل</h3><span>أثرٌ يُرى.<br />وثقةٌ تستمر.</span></div>
            <svg className="estate-stats-building" viewBox="0 0 240 290" fill="none" aria-hidden="true"><path d="M20 280V80L110 20L220 65V280M110 20V280M20 80L110 115L220 65M20 125L110 160L220 110M20 170L110 205L220 155M20 215L110 250L220 200M50 70V280M80 40V280M145 100V280M180 80V280M10 280H235" stroke="currentColor" strokeWidth="1" /></svg>
          </div>
          <div className="estate-stats-support">
            {supportingStats.map((stat) => (
              <div className="estate-stats-row" key={stat.index}>
                <span className="estate-stats-index">{stat.index}</span>
                <div className="estate-stats-row-content"><div className="estate-stats-value" dir="ltr">{stat.value}<span>{stat.suffix}</span></div><h3>{stat.label}</h3></div>
                <span className="estate-stats-cross" aria-hidden="true">↗</span>
              </div>
            ))}
          </div>
        </div>
        <div className="estate-stats-bottom"><span>التفاصيل تصنع المسكن. والاهتمام يصنع الفرق.</span><span aria-hidden="true">رؤية / تطوير / حياة</span></div>
      </div>
    </section>
  );
}
