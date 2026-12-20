import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";

const steps = [
  { num: "01", phase: "نقرأ المكان", title: "اختيار الموقع", description: "نبدأ بدراسة الموقع والمنطقة المحيطة واحتياجات السوق، ثم نختار المواقع التي تتناسب مع طبيعة المشروع ورؤيتنا التطويرية." },
  { num: "02", phase: "نرسم الاحتمالات", title: "التصميم والتخطيط", description: "نطوّر المخططات والتصاميم بعناية، مع التركيز على كفاءة المساحات والخصوصية والراحة والتفاصيل المعمارية للمشروع." },
  { num: "03", phase: "نحوّل الرسم إلى واقع", title: "التنفيذ والجودة", description: "نتابع مراحل التنفيذ والأعمال الإنشائية والتشطيبات لضمان توافقها مع المخططات والمواصفات المعتمدة للمشروع." },
  { num: "04", phase: "نهيّئ البداية الجديدة", title: "الإنجاز والتسليم", description: "نستكمل أعمال المشروع والتجهيزات النهائية، ثم ننتقل إلى إجراءات الإنجاز والتسليم والمتابعة وفق طبيعة كل مشروع." },
];

function DevelopmentDrawing({ stage }: { stage: number }) {
  return (
    <svg viewBox="0 0 280 210" fill="none" className={`journey-drawing journey-drawing-${stage}`} aria-hidden="true">
      <g className="journey-guide"><path d="M15 175H265M40 20V195M240 20V195M15 35H265" strokeDasharray="3 6" /><path d="M22 170V180M258 170V180M35 28H45M235 28H245" /></g>
      {stage === 0 ? <><path d="M50 125L140 75L235 125L145 180Z" className="journey-land" /><path d="M50 125L145 150L235 125M140 75L145 150V180" /><path d="M88 105L183 155M115 88L210 140M80 142L170 92M110 160L205 110" className="journey-guide" /><path d="M141 104S112 78 112 61A29 29 0 0 1 170 61C170 78 141 104 141 104Z" className="journey-marker" /><circle cx="141" cy="61" r="9" /></> : stage === 1 ? <><path d="M65 55H220V170H65ZM65 105H160V170M160 55V85M160 115V145M190 55V105H220M100 55V105M65 135H95M115 135H160" /><path d="M160 115A30 30 0 0 1 190 85H160M115 135A20 20 0 0 1 95 155V135" className="journey-guide" /><path d="M50 45H235M50 185H235M50 45V185M235 45V185" className="journey-guide" /><path d="M75 85H90M195 140H210M195 150H210M120 75H140" /></> : <><path d="M65 165V65L145 30L225 65V165L145 195ZM145 30V195M65 65L145 100L225 65M65 100L145 135L225 100M65 135L145 170L225 135" /><path d="M90 55V175M117 43V185M172 88V184M200 76V175" className={stage === 2 ? "journey-guide" : ""} />{stage === 2 ? <path d="M45 165V30H200M45 45H120M190 30V65M180 65H200M40 30L120 5V30" className="journey-marker" /> : <><path d="M105 180V145L128 155V188" className="journey-marker" /><path d="M235 155V120M226 132L235 117L244 132M45 155V130M36 140L45 125L54 140" /><circle cx="225" cy="40" r="23" className="journey-complete" /><path d="M214 40L222 48L237 31" className="journey-check" /></>}</>}
    </svg>
  );
}

export default function Process() {
  return (
    <section className="development-journey" aria-labelledby="journey-title">
      <div className="journey-inner">
        <div className="journey-kicker"><span>04 / من الفكرة إلى المفتاح</span><span>THE MAKING OF MASAKEN</span></div>
        <div className="journey-heading"><h2 id="journey-title">المفتاح آخر خطوة.<br /><span>العناية تبدأ قبلها بكثير.</span></h2><p>أربع مراحل مترابطة، ورؤية تظل حاضرة في كل تفصيل؛<br />لنحوّل الفكرة إلى مكان يستحق أن تسميه بيتًا.</p></div>
        <ol className="journey-stages">
          {steps.map((step, index) => <li className="journey-stage" key={step.num}>
            <div className="journey-stage-top"><span>{step.num}</span><span>{step.phase}</span></div>
            <div className="journey-drawing-wrap"><DevelopmentDrawing stage={index} /></div>
            <div className="journey-track" aria-hidden="true"><span /><i /></div>
            <h3>{step.title}</h3><p>{step.description}</p>
          </li>)}
        </ol>
        <div className="journey-signoff"><div><span className="journey-signoff-mark" aria-hidden="true">م</span><p>من أول قرار، إلى آخر تفصيل.<br /><strong>هذا هو نهج مساكن.</strong></p></div><Link href="/contact">تحدّث معنا عن خطوتك القادمة <ArrowUpLeft size={21} /></Link></div>
      </div>
    </section>
  );
}
