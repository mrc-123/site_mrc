import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Handshake,
  Building2,
  Phone,
  Mail,
  MessageCircle,
  ShieldCheck,
  CircleAlert,
  CreditCard,
  Eye,
  FileBadge,
  Clock,
} from "lucide-react";
import CTA from "@/componets/sections/CTA";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "الشروط والأحكام | مساكن الرفاهية للتطوير العقاري",
  description:
    "الشروط والأحكام القانونية الرسمية لموقع مساكن الرفاهية للتطوير العقاري، بما فـي ذلك شروط الاستخدام والحجز والبيع والدفع والتعهدات والمسؤوليات وفق الأنظمة السعودية.",
};

export const revalidate = 0;

const LAST_UPDATED = "1 محرم 1448 هـ — الموافق 7 سبتمبر 2026 م";

type Clause = {
  title: string;
  paragraphs: string[];
  list?: string[];
};
const CLAUSES: Clause[] = [
  {
    title: "المقدمة ونطاق التطبيق",
    paragraphs: [
      "مرحباً بك في الموقع الإلكتروني الرسمي لشركة مساكن الرفاهية للتطوير العقاري، ومقرها مدينة جدة، حي النزهة، شارع حراء.",
      "تنظم هذه الشروط والأحكام استخدام الموقع الإلكتروني والاطلاع على محتوياته والاستفادة من خدماته، فيما تخضع عمليات الحجز والبيع والشراء للعقود والاتفاقيات الخاصة بها والأنظمة المعمول بها في المملكة العربية السعودية.",
    ],
  },
  {
    title: "خدمات الموقع الإلكتروني",
    paragraphs: [
      "يهدف الموقع الإلكتروني لمساكن الرفاهية إلى التعريف بالشركة ومشاريعها العقارية، وعرض الوحدات المتاحة ومواصفاتها وأسعارها، وتسهيل التواصل مع فريق المبيعات وتنسيق زيارات المشاريع.",
      "لا يُعد الموقع منصة لإبرام عقود البيع أو استلام المدفوعات، ويتم استكمال إجراءات الشراء والحجز من خلال قنوات الشركة الرسمية.",
      "يجوز للشركة تطوير محتويات الموقع وخدماته وتحديثها بما يتناسب مع احتياجات العملاء ومستجدات العمل.",
    ],
  },
  {
    title: "الاستخدام المشروع للموقع",
    paragraphs: [
      "يلتزم مستخدم الموقع باستخدامه بصورة مشروعة، وبما يتوافق مع الأنظمة المعمول بها في المملكة العربية السعودية.",
    ],
    list: [
      "تقديم معلومات صحيحة عند تعبئة نماذج التواصل والاستفسار.",
      "عدم استخدام الموقع بطريقة تضر بمحتوياته أو تؤثر على تشغيله.",
      "عدم محاولة الوصول غير المصرح به إلى أنظمة الموقع أو بياناته.",
      "عدم استغلال محتويات الموقع لأغراض تجارية غير مصرح بها.",
    ],
  },
  {
    title: "حقوق الملكية الفكرية",
    paragraphs: [
      "تخضع محتويات الموقع، بما فيها الشعارات والهويات البصرية والصور ومقاطع الفيديو والتصاميم المعمارية والمخططات والنصوص، لحقوق الملكية الفكرية الخاصة بمساكن الرفاهية أو أصحاب الحقوق المعنيين.",
      "يُسمح بالاطلاع على محتويات الموقع ومشاركتها للأغراض الشخصية المشروعة، ولا يجوز استغلالها تجارياً أو تحريفها أو استخدامها بصورة تنتهك حقوق أصحابها دون الحصول على الإذن اللازم.",
    ],
  },
  {
    title: "معلومات المشاريع والوحدات والأسعار",
    paragraphs: [
      "تحرص مساكن الرفاهية على عرض معلومات مشاريعها ووحداتها العقارية وأسعارها ومساحاتها ومواصفاتها بدقة، وقد تخضع بعض المعلومات للتحديث وفق حالة توفر الوحدات والمستجدات.",
      "تُعرض محتويات الموقع لأغراض تعريفية وتسويقية، وتُعتمد التفاصيل النهائية للوحدة والسعر والمواصفات والضمانات وفق الاتفاقيات والعقود المبرمة مع العميل، دون الإخلال بالالتزامات النظامية للشركة.",
      "قد تختلف الصور والتصاميم التوضيحية والمحاكاة المعمارية، عند استخدامها، عن بعض تفاصيل التنفيذ الفعلي، مع الالتزام بالمواصفات المعتمدة والمتفق عليها.",
      "تخضع الأسعار والعروض الترويجية لشروطها ومددها المحددة، وتُطبق الضرائب والرسوم العقارية وفق الأنظمة المعمول بها وحالة استحقاق العميل.",
    ],
  },
  {
    title: "الحجز والشراء والدفع",
    paragraphs: [
      "يتم حجز الوحدات العقارية واستكمال إجراءات الشراء من خلال قنوات الشركة الرسمية، وفق الشروط والاتفاقيات المعتمدة لكل عملية.",
      "تُحدد مبالغ الحجز وشروط استردادها وآلية السداد ومواعيد التسليم ضمن الاتفاقيات والعقود الخاصة بالوحدة العقارية.",
      "تنبه مساكن الرفاهية عملاءها إلى ضرورة التحقق من بيانات الحسابات البنكية الرسمية للشركة قبل إجراء أي تحويل مالي، وعدم تحويل مبالغ الحجز أو الشراء إلى حسابات شخصية أو جهات غير معتمدة.",
    ],
  },
  {
    title: "مسؤولية الموقع والروابط الخارجية",
    paragraphs: [
      "تسعى مساكن الرفاهية إلى المحافظة على دقة محتويات الموقع واستمرارية خدماته، إلا أن بعض الخدمات قد تتأثر بأعمال الصيانة أو التحديثات أو الأعطال التقنية.",
      "لا يترتب على تصفح الموقع بذاته إبرام عقد بيع أو شراء، ولا تخل هذه الشروط بأي حقوق أو التزامات مقررة بموجب الأنظمة المعمول بها.",
      "قد يتضمن الموقع روابط لمنصات خارجية، مثل الخرائط ومواقع التواصل الاجتماعي، وتخضع هذه المنصات لشروط الاستخدام وسياسات الخصوصية الخاصة بها.",
    ],
  },
  {
    title: "الأنظمة المعمول بها وتحديث الشروط",
    paragraphs: [
      "تخضع هذه الشروط والأحكام للأنظمة المعمول بها في المملكة العربية السعودية، وتختص الجهات القضائية المختصة بالنظر في أي نزاع ينشأ عن تطبيقها.",
      "يجوز لمساكن الرفاهية تحديث هذه الشروط والأحكام عند الحاجة، وتُنشر النسخة المحدثة على الموقع الإلكتروني الرسمي للشركة، دون الإخلال بالحقوق والالتزامات الناشئة عن العقود والاتفاقيات السابقة.",
    ],
  },
  {
    title: "التواصل معنا",
    paragraphs: [
      "يسعدنا في مساكن الرفاهية استقبال استفساراتكم وملاحظاتكم المتعلقة بالموقع أو بالشروط والأحكام عبر قنوات التواصل الرسمية التالية:",
    ],
    list: [
      "الهاتف المباشر: 0509996115",
      "الرقم الموحد: 920007936",
      "البريد الإلكتروني: MSC22@OUTLOOK.SA",
      "المقر الرئيسي: جدة، حي النزهة، شارع حراء.",
      "نموذج التواصل المتاح عبر الموقع الإلكتروني.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      {/* Hero */}
      <section
        className="
          relative overflow-hidden
          bg-gradient-to-b from-[var(--navy)] via-[#0d223f] to-white
          pt-28 pb-20 md:pt-32 md:pb-28 lg:pt-36
        "
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[var(--primary)] opacity-30 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-10 top-32 h-72 w-72 rounded-full bg-[var(--accent)] opacity-20 blur-[130px]"
        />

        <div className="container-main relative text-white">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-1.5 ring-1 ring-white/10 backdrop-blur">
              <FileText size={14} className="text-[var(--accent)]" />
              <span className="text-[11.5px] font-black tracking-wide text-white/70">
                الشروط والأحكام
              </span>
            </div>

            <h1
              className="
                text-4xl font-medium leading-tight tracking-[-0.02em]
                sm:text-5xl md:text-[56px]
              "
            >
              شفافـية وتأويل قانوني واضح
              <span className="block text-[var(--accent)] mt-2">
                فـي كل خطوات تعاملاتنا معكم
              </span>
            </h1>

            <p
              className="
                mt-6 text-base leading-8 text-white/65
                md:text-lg md:leading-9
              "
            >
              وثيقة رسمية تشرح بالتفصيل كافة الأحكام والشروط القانونية التي
              تحكم علاقتك مع مساكن الرفاهية كزائر أو عميل، مع الالتزام الكامل
              بالأنظمة السعودية المعمول بها فـي مجالات العقارات والتجارة الإلكترونية.
            </p>

            <div className="mx-auto mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-4">
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 backdrop-blur">
                <Clock size={16} className="text-[var(--accent)]" />
                <div className="text-start">
                  <div className="text-[11px] text-white/55">آخر تحديث</div>
                  <div className="text-[13px] font-black tracking-tight">
                    {LAST_UPDATED}
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 backdrop-blur">
                <ShieldCheck size={16} className="text-emerald-400" />
                <div className="text-start">
                  <div className="text-[11px] text-white/55">
                    مراجعة قانونية
                  </div>
                  <div className="text-[13px] font-black tracking-tight">
                    مطابقة للأنظمة السعودية
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* الملخص السريع */}
      <section className="pt-14 md:pt-20 bg-white">
        <div className="container-main">
          <div className="mx-auto max-w-6xl grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Building2 size={18} />,
                tone: "primary",
                title: "وحدات جاهزة للسكن",
                subtitle:
                  "كل وحداتنا مكتملة رسمياً، لا بيع تحت الإنشاء، تسليم فوري.",
              },
              {
                icon: <CreditCard size={18} />,
                tone: "accent",
                title: "دفعات إلكترونية رسمية",
                subtitle:
                  "التحويل البنكي والشيكات المعتمدة وحسابات رسمية موثقة.",
              },
              {
                icon: <FileBadge size={18} />,
                tone: "emerald",
                title: "عقود موثقة قانونياً",
                subtitle:
                  "عقود بيع نهائية وتوثيق رسمي بمكاتب التوثيق المعتمدة.",
              },
              {
                icon: <Eye size={18} />,
                tone: "amber",
                title: "شفافـية تامة فـي الأسعار",
                subtitle:
                  "كل الأسعار معلنة صراحة، بدون تكاليف خفـية أو رسوم غير معلنة.",
              },
            ].map((c, i) => (
              <div
                key={i}
                className="
                  rounded-2xl border border-slate-200 bg-white p-5
                  shadow-[0_1px_0_rgba(148,163,184,0.05)]
                  transition-all duration-200
                  hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.06)]
                "
              >
                <span
                  className={
                    c.tone === "primary"
                      ? "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] ring-1 ring-[var(--primary)]/25"
                      : c.tone === "accent"
                        ? "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] ring-1 ring-[var(--accent)]/25"
                        : c.tone === "emerald"
                          ? "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-500 ring-1 ring-emerald-400/25"
                          : "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-500 ring-1 ring-amber-400/25"
                  }
                >
                  {c.icon}
                </span>
                <h4 className="mt-4 text-[14.5px] font-black tracking-tight text-[var(--navy)]">
                  {c.title}
                </h4>
                <p className="mt-1.5 text-[12.5px] leading-6 text-slate-500">
                  {c.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* المحتوى القانوني */}
      <section className="section-space bg-white pt-14 md:pt-16">
        <div className="container-main">
          <div className="mx-auto grid gap-12 lg:grid-cols-[280px_1fr]">
            {/* فهرس جانبي */}
            <aside className="lg:sticky lg:top-24 h-fit hidden lg:block">
              <div
                className="
                  rounded-3xl border border-slate-200 bg-white p-5
                  shadow-[0_10px_40px_rgba(15,23,42,0.05)]
                "
              >
                <div className="mb-4 flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <FileText size={17} />
                  </span>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500 tracking-wide">
                      جدول المواد القانونية
                    </div>
                    <div className="text-[14px] font-black text-[var(--navy)]">
                      المحتويات
                    </div>
                  </div>
                </div>

                <ul className="space-y-1.5 text-[13px]">
                  {CLAUSES.map((s, i) => (
                    <li key={s.title}>
                      <a
                        href={`#clause-${i}`}
                        className="
                          flex items-center gap-2.5 rounded-xl px-3 py-2
                          text-slate-600 transition-all duration-150
                          hover:bg-[var(--accent)]/[0.06] hover:text-[var(--primary)]
                        "
                      >
                        <span className="font-black text-[11px] text-slate-400">
                          م. {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-semibold leading-tight truncate">
                          {s.title}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 pt-5 border-t border-slate-100 flex items-start gap-2.5">
                  <AlertTriangle
                    size={15}
                    className="mt-0.5 shrink-0 text-amber-500"
                  />
                  <p className="text-[11.5px] leading-6 text-slate-500">
                    إذا كان لديك أي سؤال بخصوص أي بند قانوني، يُرجى التواصل مع
                    فريق الامتثال والمحاماة لدى الشركة قبل إجراء أي تعامل.
                  </p>
                </div>
              </div>
            </aside>

            {/* البنود القانونية */}
            <div className="space-y-10 max-w-3xl mx-auto lg:mx-0">
              {CLAUSES.map((cl, i) => (
                <article
                  id={`clause-${i}`}
                  key={cl.title}
                  className="
                    scroll-mt-28
                    rounded-3xl border border-slate-200 bg-white
                    p-7 md:p-10
                    shadow-[0_1px_0_rgba(148,163,184,0.06)]
                  "
                >
                  <header className="mb-6 flex items-start gap-4">
                    <span
                      className="
                        inline-flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl
                        bg-gradient-to-br from-[var(--primary)]/15 via-white to-[var(--accent)]/15
                        ring-1 ring-[var(--primary)]/25
                        text-[var(--primary)]
                      "
                    >
                      <span className="text-[9px] font-black leading-none text-slate-400 tracking-widest">
                        CLAUSE
                      </span>
                      <span className="mt-0.5 text-[14px] font-black leading-none tracking-tight">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <div className="flex-1">
                      <h2
                        className="
                          mt-1 text-[22px] font-black leading-tight tracking-[-0.015em]
                          text-[var(--navy)] md:text-[24px]
                        "
                      >
                        {cl.title}
                      </h2>
                    </div>
                  </header>

                  <div
                    className="
                      space-y-4 text-[15px] leading-8 text-slate-700
                      md:text-[16px] md:leading-9
                    "
                  >
                    {cl.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {cl.list && cl.list.length > 0 && (
                      <ul className="space-y-3 mt-2">
                        {cl.list.map((li, liIdx) => (
                          <li
                            key={liIdx}
                            className="flex items-start gap-3.5 text-[14.5px] leading-7 text-slate-700 md:text-[15px]"
                          >
                            <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)]/[0.08] text-[var(--primary)] ring-1 ring-[var(--primary)]/20">
                              <CheckCircle2 size={11} />
                            </span>
                            <span>{li}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* بطاقة تواصل قانوني */}
      <section className="pb-16 md:pb-24 bg-white">
        <div className="container-main">
          <div
            className="
              relative
              mx-auto max-w-5xl
              overflow-hidden
              rounded-[32px]
              bg-gradient-to-l from-[var(--navy)] via-[#0e2a4f] to-[var(--navy)]
              p-8
              ring-1 ring-white/10
              text-white
              md:p-12
            "
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-[var(--accent)] opacity-25 blur-[130px]"
            />

            <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1 text-[11px] font-black text-[var(--accent)] ring-1 ring-white/10">
                  <Handshake size={11} />
                  فريق الامتثال القانوني
                </div>
                <h3
                  className="
                    text-2xl font-medium leading-tight tracking-[-0.02em]
                    md:text-[36px]
                  "
                >
                  لديك استفسار قانوني أو لغو فـي أي بند؟
                  <span className="block text-[var(--accent)] mt-1">
                    فريقنا القانوني جاهز لمساعدتك الآن
                  </span>
                </h3>
                <p className="mt-4 text-[14px] leading-7 text-white/65 md:text-[15px]">
                  يمكنك التواصل مباشرة مع فريق الامتثال القانوني لمساكن الرفاهية
                  خلال الدوام الرسمي، وسنعمل على الرد على كافة تساؤلاتكم
                  وتوضيح أي غموض فـي شروطنا خلال مواعيد العمل الرسمية.
                </p>
                <div className="mt-5 flex items-center gap-2.5 text-[12px] text-white/55">
                  <CircleAlert size={13} />
                  رد فوري خلال ٢٤ ساعة عمل كحد أقصى
                </div>
              </div>

              <div className="space-y-3">
                <a
                  href={CONTACT.tel.sales}
                  className="
                    flex items-center gap-4
                    rounded-2xl border border-white/10 bg-white/[0.05] p-4
                    backdrop-blur transition-all duration-200
                    hover:-translate-y-0.5 hover:bg-white/[0.09] hover:border-[var(--primary)]/40
                  "
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/20 text-white ring-1 ring-[var(--primary)]/40">
                    <Phone size={17} />
                  </span>
                  <div className="flex-1">
                    <div className="text-[13px] text-white/55">
                      هاتف قسم الامتثال القانوني
                    </div>
                    <div className="text-[15px] font-black tracking-tight">
                      {CONTACT.phones.sales}
                    </div>
                  </div>
                </a>
                <a
                  href={CONTACT.email.href}
                  className="
                    flex items-center gap-4
                    rounded-2xl border border-white/10 bg-white/[0.05] p-4
                    backdrop-blur transition-all duration-200
                    hover:-translate-y-0.5 hover:bg-white/[0.09] hover:border-[var(--accent)]/40
                  "
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/20 text-white ring-1 ring-[var(--accent)]/40">
                    <Mail size={17} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] text-white/55">
                      بريد الامتثال القانوني
                    </div>
                    <div className="text-[14px] font-black tracking-tight truncate">
                      {CONTACT.email.address}
                    </div>
                  </div>
                </a>
                <Link
                  href="/contact"
                  className="
                    flex items-center justify-center gap-3
                    rounded-2xl
                    bg-gradient-to-l from-[var(--primary)] to-[var(--accent)]
                    px-5 py-4
                    shadow-[0_18px_40px_rgba(10,102,255,0.35)]
                    transition-all duration-200
                    hover:-translate-y-0.5
                  "
                >
                  <MessageCircle size={16} />
                  <span className="text-[13px] font-black tracking-tight">
                    زر صفحة التواصل للتواصل المباشر
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
