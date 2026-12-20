import type { Metadata } from "next";
import Link from "next/link";
import {
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  Handshake,
  Building2,
  Mail,
  Phone,
  MessageCircle,
  FileText,
} from "lucide-react";
import CTA from "@/componets/sections/CTA";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "الأسئلة الشائعة | مساكن الرفاهية للتطوير العقاري",
  description:
    "أجوبة شاملة لأكثر الاستفسارات شيوعاً حول شراء الوحدات، الحجز، التمويل، الضمانات، وتسليم الوحدات من مساكن الرفاهية.",
  keywords: [
    "الاسئلة الشائعة عقار",
    "FAQ مساكن الرفاهية",
    "شروط الحجز العقاري",
    "تسليم الوحدات",
    "التمويل العقاري فـي السعودية",
  ],
};

export const revalidate = 0;

type FAQItem = {
  q: string;
  a: string;
  icon?: React.ReactNode;
};

const GENERAL_FAQS: FAQItem[] = [
  
  {
    q: "متى تأسست شركة مساكن الرفاهية للتطوير العقاري؟",
    a: "تأسست شركة مساكن الرفاهية فـي عام 2010 م، ولديها سجل حافل لأكثر من 14 عاماً من النمو المستمر وإنجاز أكثر من 50 مشروع عقاري جاهز وخدمة أكثر من 1000 عميل سعيد فـي جميع أنحاء المملكة.",
  },
  {
    q: "أين توجد مقرات ومشاريع الشركة؟",
    a: "المقر الرئيسي للشركة فـي جدة — حي النزهة — شارع حراء، وتتركز مشاريعنا السكنية والاستثمارية حصراً فـي المواقع الأكثر حيوية بالمنطقة الغربية ومدينة جدة تحديداً.",
  },
  {
    q: "هل وحداتكم معتمدة من الجهات الرسمية؟",
    a: "نعم. جميع مشاريعنا ووحداتنا السكنية مرخصة ومسجلة رسمياً لدى الجهات المعنية، مع استكمال كافة الاشتراطات الهندسية والقانونية وفق المعايير المعمول بها فـي المملكة العربية السعودية.",
  },
];

const RESERVATION_FAQS: FAQItem[] = [
  {
    q: "ما هي خطوات شراء وحدة من مساكن الرفاهية؟",
    a: "تبدأ رحلتك باختيار الوحدة المناسبة ومعاينتها، ثم توقيع نموذج الحجز المبدئي واستكمال إجراءات الشراء والتمويل إن وجد، وصولاً إلى توثيق الملكية وتسليم الوحدة وفق الاتفاق المعتمد.",
},
{
    q: "هل يمكن لغير السعوديين تملّك العقارات؟",
    a: "نعم، وفق نظام تملّك غير السعوديين للعقار والضوابط والنطاقات الجغرافية المعتمدة في المملكة. ويساعدك فريق المبيعات لدينا في التحقق من أهلية التملّك ومعرفة المشاريع المتاحة لك.",
},
{
    q: "هل يمكن شراء الوحدة عن طريق التمويل العقاري؟",
    a: "نعم، يمكنك شراء الوحدة نقداً أو عن طريق التمويل العقاري، وفق شروط ومتطلبات الجهات التمويلية المعتمدة، ويساعدك فريق المبيعات في التعرف على الخيارات المتاحة.",
},
{
    q: "هل يمكن إلغاء الحجز واسترداد مبلغ الحجز؟",
    a: "تخضع إمكانية إلغاء الحجز واسترداد المبالغ المدفوعة للشروط الموضحة في اتفاقية الحجز والأنظمة المعمول بها، ويتم توضيح هذه الشروط للعميل قبل إتمام الحجز.",
},
];

const PAYMENT_FAQS: FAQItem[] = [
  {
    q: "ما هي طرق الدفع المتاحة؟",
    a: "نقبل التحويل البنكي المباشر، والمدفوعات بالشيكات المعتمدة، والتحويلات عبر المنصات الإلكترونية الرسمية، بالإضافة إلى التمويل العقاري الحكومي والخاص المعتمد على حسب أهلية العميل لدى البنوك.",
  },
  {
    q: "هل تقدّمون تمويلاً للوحدات؟",
    a: "لا نقدم تمويلاً مباشراً، لكن فريقنا المختص يرافقك خطوة بخطوة فـي إكمال كافة معاملاتك التمويلية لدى البنوك والجهات الرسمية بناءً على أهليتك، مجاناً ودون أي عمولات إضافـية، حتى الموافقة النهائية وتسليم الوحدة.",
  },
  {
    q: "هل الأسعار المعلنة شاملة الضريبة؟",
    a: "تخضع عمليات بيع العقارات لضريبة التصرفات العقارية بنسبة 5%، وتتحمل الدولة الضريبة عن المسكن الأول للمواطن السعودي المستحق، بما لا يتجاوز مليون ريال من قيمة العقار، وتُستحق الضريبة على ما يزيد عن ذلك. أما غير السعوديين والمواطنون غير المستفيدين من الإعفاء أو تحمل الدولة للضريبة، فتُطبق عليهم الضريبة المستحقة وفق الأنظمة المعتمدة، ويتم سدادها قبل أو عند إتمام إجراءات الإفراغ العقاري.",
},
  {
    q: "هل يمكن الدفع على أقساط دون تمويل بنكي؟",
    a: "يتم اتخاذ القرار بشأن خطط الأقساط الداخلية لكل حالة على حدة حسب نوع الوحدة والعميل؛ يُرجى التواصل مع فريق المبيعات مباشرة لمناقشة الخيارات المتاحة لك.",
  },
];

const WARRANTY_FAQS: FAQItem[] = [
 {
    q: "ما الضمانات المقدمة على الوحدات السكنية؟",
    a: "تلتزم مساكن الرفاهية بتقديم ضمانات طويلة الأمد لتعزيز جودة السكن وراحة المالك، تشمل ضمان العزل المائي لمدة 9 سنوات بعد سنة الانتظار، وضمان المفاتيح والأفياش الكهربائية لمدة 25 سنة، وضمان تأسيس التكييف وتمديدات الدكت والجريلات لمدة 10 سنوات، وضمان الأبواب ضد عيوب الصناعة والعثة والحشرات لمدة 10 سنوات، وذلك وفق شروط وأحكام وثائق الضمان المعتمدة.",
},
  {
    q: "هل هناك خدمات ما بعد البيع؟",
    a: "نعم، بعد التسليم يظل فريق مساكن الرفاهية على اتصال دائم مع العملاء للرد على استفساراتهم والمتابعة مع موردي التشطيبات، بالإضافة إلى إدارة وحداتنا الاستثمارية فـي تأجير الوحدات وتحصيل الإيجارات عند رغبة العميل.",
  },
  {
    q: "هل يوجد مواقف سيارات فـي المشاريع؟",
    a: "جميع مشاريعنا تحتوي على مواقف سيارات مغطاة وذات مستوى فندقـي مخصصة لكل وحدة، مع مواقف ضيافة ومناطق انتظار إضافـية للزوار، وكاميرات مراقبة وحماية على مدار الساعة.",
  },
  {
    q: "هل يمكن زيارة المشروع أو الوحدة قبل الشراء؟",
    a: "بالتأكيد، ونجدد الدعوة لك فـي أي وقت لزيارة المشروع والوحدة المعنية، والاطلاع على التشطيبات والارضيات والتكييفات والبنية التحتية بنفسك، بحضور مندوب مختص يشرح لك كل التفاصيل والإجابة على استفساراتك.",
  },
];

type Category = {
  id: string;
  title: string;
  items: FAQItem[];
};

const CATEGORIES: Category[] = [
  { id: "general", title: "عن الشركة", items: GENERAL_FAQS },
  { id: "reservation", title: "الحجز والشراء", items: RESERVATION_FAQS },
  { id: "payment", title: "الدفع والتمويل", items: PAYMENT_FAQS },
  { id: "warranty", title: "الضمانات والتسليم", items: WARRANTY_FAQS },
];

export default function FAQPage() {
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
          className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[var(--primary)] opacity-30 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-[var(--accent)] opacity-20 blur-[140px]"
        />

        <div className="container-main relative text-white">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-1.5 ring-1 ring-white/10 backdrop-blur">
              <HelpCircle size={14} className="text-[var(--accent)]" />
              <span className="text-[11.5px] font-black tracking-wide text-white/70">
                الأسئلة الشائعة
              </span>
            </div>

            <h1
              className="
                text-4xl font-medium leading-tight tracking-[-0.02em]
                sm:text-5xl md:text-6xl
              "
            >
              كل إجاباتك فـي مكان واحد
              <span className="block text-[var(--accent)] mt-2">
                بكل وضوح وشفافـية تامة
              </span>
            </h1>

            <p
              className="
                mt-6 text-base leading-8 text-white/65
                md:text-lg md:leading-9
              "
            >
              قمنا بتجميع أكثر الأسئلة شيوعاً حول مشاريعنا، وآلية الحجز،
              والتمويل، وضمانات تسليم الوحدات. إن لم تجد ما تبحث عنه،
              فريقنا جاهز للرد عليك خلال 24 ساعة.
            </p>

            {/* إحصائيات سريعة */}
            <div className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                <div className="text-[11px] font-bold text-white/50">
                  إجابات مفصلة
                </div>
                <div className="mt-2 text-[28px] font-black tracking-tight">
                  16+
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                <div className="text-[11px] font-bold text-white/50">
                  وقت الرد
                </div>
                <div className="mt-2 text-[28px] font-black tracking-tight">
                  24 ساعة
                </div>
              </div>
              <div className="
                rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur
                col-span-2 sm:col-span-1
              ">
                <div className="text-[11px] font-bold text-white/50">
                  دعم مباشر
                </div>
                <div className="mt-2 text-[28px] font-black tracking-tight">
                  7 أيام
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="section-space bg-white">
        <div className="container-main">
          <div className="mx-auto max-w-4xl space-y-16">
            {CATEGORIES.map((cat) => (
              <div key={cat.id}>
                {/* عنوان القسم */}
                <div className="mb-6 flex items-center gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/25 text-[var(--primary)]">
                    {cat.id === "general" && <Building2 size={18} />}
                    {cat.id === "reservation" && <FileText size={18} />}
                    {cat.id === "payment" && <Handshake size={18} />}
                    {cat.id === "warranty" && <ShieldCheck size={18} />}
                  </span>
                  <div>
                    <h2
                      className="
                        text-2xl font-black tracking-tight text-[var(--navy)]
                        md:text-3xl
                      "
                    >
                      {cat.title}
                    </h2>
                    <p className="mt-1 text-[13px] text-slate-500">
                      {cat.items.length} سؤال وإجابة فـي هذا القسم
                    </p>
                  </div>
                </div>

                {/* أسئلة القسم */}
                <div className="space-y-3.5">
                  {cat.items.map((item, i) => (
                    <details
                      key={i}
                      className="
                        group
                        rounded-2xl
                        border
                        border-slate-200
                        bg-white
                        p-5
                        shadow-[0_1px_0_rgba(148,163,184,0.05)]
                        transition-all
                        duration-200
                        open:shadow-[0_18px_45px_rgba(15,23,42,0.06)]
                        open:border-[var(--primary)]/20
                        open:bg-gradient-to-l open:from-[var(--primary)]/[0.02] open:to-white
                      "
                    >
                      <summary
                        className="
                          flex cursor-pointer list-none items-start justify-between gap-6
                        "
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="
                              mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl
                              bg-slate-100 text-[12px] font-black text-slate-500
                              transition-colors duration-200
                              group-open:bg-[var(--primary)] group-open:text-white
                            "
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <h3
                            className="
                              text-[15px] font-black leading-7 text-[var(--navy)]
                              md:text-[16px] md:leading-8
                            "
                          >
                            {item.q}
                          </h3>
                        </div>
                        <span
                          className="
                            mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full
                            bg-slate-100 text-slate-500
                            transition-all duration-200
                            group-open:rotate-180
                            group-open:bg-[var(--accent)]
                            group-open:text-white
                          "
                        >
                          <ChevronDown size={15} />
                        </span>
                      </summary>
                      <div
                        className="
                          mt-5 mr-10 md:mr-[70px]
                          text-[14px] leading-8 text-slate-600
                          md:text-[15px] md:leading-9
                        "
                      >
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* لم تجد إجابتك؟ تواصل معنا */}
      <section className="pb-16 md:pb-24 bg-white">
        <div className="container-main">
          <div
            className="
              relative
              mx-auto max-w-6xl
              overflow-hidden
              rounded-[32px]
              bg-gradient-to-l from-[var(--navy)] via-[#0e2a4f] to-[var(--navy)]
              p-8
              ring-1 ring-white/10
              text-white
              md:p-12 lg:p-14
            "
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[var(--primary)] opacity-30 blur-[120px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-[var(--accent)] opacity-20 blur-[120px]"
            />

            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1 text-[11px] font-black text-[var(--accent)] ring-1 ring-white/10">
                  دعم مباشر
                </div>
                <h3
                  className="
                    text-3xl font-medium leading-tight tracking-[-0.02em]
                    md:text-[44px]
                  "
                >
                  لم تجد إجابة لسؤالك؟
                  <span className="block text-[var(--accent)]">
                    فريقنا هنا لمساعدتك الآن
                  </span>
                </h3>
                <p className="mt-5 text-[15px] leading-8 text-white/65 md:text-[16px] md:leading-9">
                  لا تتردد فـي التواصل مع فريق العملاء فـي مساكن الرفاهية
                  بأي طريقة تناسبك. نضمن لك رداً تفصيلياً خلال 24 ساعة عمل
                  كحد أقصى من تلقـي رسالتك.
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={CONTACT.whatsapp.sales}
                  target="_blank"
                  rel="noreferrer"
                  className="
                    group
                    flex items-center gap-4
                    rounded-2xl border border-white/10 bg-white/[0.05] p-4
                    backdrop-blur transition-all duration-200
                    hover:-translate-y-0.5 hover:bg-white/[0.09] hover:border-emerald-400/40
                  "
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-400 ring-1 ring-emerald-400/30">
                    <MessageCircle size={18} />
                  </span>
                  <div className="flex-1">
                    <div className="text-[15px] font-black tracking-tight">
                      واتساب المبيعات المباشر
                    </div>
                    <div className="mt-0.5 text-[12px] text-white/55">
                      ردود فورية خلال الدوام الرسمي
                    </div>
                  </div>
                </a>

                <a
                  href={CONTACT.tel.sales}
                  className="
                    group
                    flex items-center gap-4
                    rounded-2xl border border-white/10 bg-white/[0.05] p-4
                    backdrop-blur transition-all duration-200
                    hover:-translate-y-0.5 hover:bg-white/[0.09] hover:border-[var(--primary)]/40
                  "
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/20 text-white ring-1 ring-[var(--primary)]/40">
                    <Phone size={18} />
                  </span>
                  <div className="flex-1">
                    <div className="text-[15px] font-black tracking-tight">
                      اتصال مباشر بالمبيعات
                    </div>
                    <div className="mt-0.5 text-[12px] text-white/55">
                      {CONTACT.phones.sales}
                    </div>
                  </div>
                </a>

                <Link
                  href="/contact"
                  className="
                    group
                    flex items-center gap-4
                    rounded-2xl
                    bg-gradient-to-l from-[var(--primary)] to-[var(--accent)]
                    p-4
                    shadow-[0_18px_40px_rgba(10,102,255,0.35)]
                    transition-all duration-200
                    hover:-translate-y-0.5
                  "
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Mail size={18} />
                  </span>
                  <div className="flex-1">
                    <div className="text-[15px] font-black tracking-tight">
                      زر صفحة التواصل
                    </div>
                    <div className="mt-0.5 text-[12px] text-white/80">
                      نموذج تواصل شامل مع فريقنا
                    </div>
                  </div>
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
