import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Shield,
  Mail,
  Phone,
  MessageCircle,
  UserCheck,
  Database,
  Eye,
  Handshake,
} from "lucide-react";
import CTA from "@/componets/sections/CTA";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "سياسة الخصوصية | مساكن الرفاهية للتطوير العقاري",
  description:
    "سياسة الخصوصية الخاصة بمساكن الرفاهية للتطوير العقاري، توضح كيفـية جمع وحماية واستخدام البيانات الشخصية لعملائنا وزوار الموقع وفق الأنظمة السعودية.",
};

export const revalidate = 0;

const LAST_UPDATED = "1 محرم 1448 هـ — الموافق 7 سبتمبر 2026 م";

type Section = {
  title: string;
  paragraphs: string[];
};

const SECTIONS: Section[] = [
  {
    title: "مقدمة وتعريف الشركة",
    paragraphs: [
      "شركة مساكن الرفاهية للتطوير العقاري (المشار إليها بـ \"نحن\" أو \"الشركة\") مسجلة قانوناً فـي المملكة العربية السعودية، ويقع مقرها الرئيسي فـي جدة — حي النزهة — شارع حراء. تحترم الشركة خصوصية جميع زوار موقعها الإلكتروني وعملائها الحاليين والمستقبليين، وتتعهد بحماية كافة المعلومات والبيانات الشخصية التي يقدمونها وفق أعلى المعايير التقنية والقانونية المعمول بها.",
      "تُعد سياسة الخصوصية هذه جزءاً لا يتجزأ من شروط استخدام موقع مساكن الرفاهية الرسمي، ويُفترض أن كل زائر أو مستخدم للموقع قد اطلع عليها ووافق على جميع بنودها قبل التسجيل أو تقديم أي بيانات شخصية أو إجراء أي تعامل مع الشركة عبر المنصات الرقمية أو فروعها الميدانية.",
    ],
  },
  {
    title: "ما هي البيانات التي نجمعها؟",
    paragraphs: [
      "تجمع مساكن الرفاهية البيانات التي يقدمها الزائر طوعاً عند تعبئة نموذج التواصل أو الاستفسار عن أحد المشاريع، والتي قد تشمل الاسم ورقم الهاتف والبريد الإلكتروني ومعلومات الاستفسار.",
      "نقتصر في جمع البيانات الشخصية على القدر اللازم للرد على الاستفسارات وتقديم الخدمات المطلوبة. وفي حال رغبة العميل في إتمام عملية شراء أو حجز وحدة عقارية، يتم طلب البيانات والمستندات اللازمة لاستكمال الإجراءات النظامية ذات الصلة.",
    ],
},
 {
    title: "كيف نستخدم بياناتك الشخصية؟",
    paragraphs: [
      "تستخدم مساكن الرفاهية البيانات الشخصية التي تقدمها للرد على استفساراتك، والتواصل معك بشأن المشاريع والوحدات العقارية، وتنسيق الزيارات، واستكمال إجراءات الحجز والشراء عند رغبتك بذلك.",
      "نلتزم باستخدام بياناتك في حدود الأغراض التي جُمعت من أجلها، وعدم استخدامها لأغراض تسويقية دون موافقتك، مع الالتزام بأحكام نظام حماية البيانات الشخصية والأنظمة المعمول بها في المملكة العربية السعودية.",
    ],
},
  {
    title: "حماية البيانات والخصوصية",
    paragraphs: [
      "تحرص مساكن الرفاهية على حماية البيانات الشخصية التي يقدمها الزوار عبر الموقع، واتخاذ التدابير المناسبة للحفاظ على سريتها ومنع الوصول غير المصرح به إليها.",
      "لا نبيع البيانات الشخصية أو نتاجر بها، ولا نشاركها مع أطراف أخرى إلا عند الحاجة لتقديم الخدمة المطلوبة أو وفق ما تسمح به الأنظمة المعمول بها في المملكة العربية السعودية.",
    ],
},
 {
    title: "مشاركة البيانات مع أطراف أخرى",
    paragraphs: [
      "لا تشارك مساكن الرفاهية بيانات الزوار مع أطراف أخرى إلا عند الحاجة لتقديم الخدمة المطلوبة أو استيفاء المتطلبات النظامية، وفق أحكام نظام حماية البيانات الشخصية.",
    ],
},
{
    title: "ملفات تعريف الارتباط (Cookies)",
    paragraphs: [
      "قد يستخدم الموقع ملفات تعريف الارتباط اللازمة لتشغيل بعض وظائفه وتحسين تجربة التصفح. ويمكن للزائر التحكم فيها من خلال إعدادات المتصفح الخاص به.",
    ],
},
{
    title: "حقوقك المتعلقة ببياناتك الشخصية",
    paragraphs: [
      "يحق لك طلب الاطلاع على بياناتك الشخصية والحصول على نسخة منها، وتصحيحها أو طلب إتلافها، وسحب موافقتك على معالجتها، وفق الأنظمة المعمول بها.",
      "يمكنك ممارسة حقوقك من خلال التواصل معنا عبر قنوات الاتصال الرسمية للشركة، كما يحق لك تقديم شكوى إلى الجهة المختصة.",
    ],
},
{
    title: "روابط المواقع الخارجية",
    paragraphs: [
      "قد يتضمن الموقع روابط لمنصات خارجية، مثل الخرائط ومواقع التواصل الاجتماعي. وتخضع هذه المنصات لسياسات الخصوصية الخاصة بها، والتي ننصح بمراجعتها عند استخدامها.",
    ],
},
{
    title: "تحديثات سياسة الخصوصية",
    paragraphs: [
      "قد يتم تحديث سياسة الخصوصية عند الحاجة بما يتوافق مع تطوير الموقع والمتطلبات النظامية، وتُنشر النسخة المحدثة على هذه الصفحة مع توضيح تاريخ آخر تحديث، وإشعار المستخدمين بالتغييرات الجوهرية عند الاقتضاء.",
    ],
},
  {
    title: "كيف تتواصل معنا بخصوص الخصوصية؟",
    paragraphs: [
      "نرحب بأي استفسار أو ملاحظة أو طلب يتعلق بسياسة الخصوصية أو بياناتك الشخصية من خلال قنوات التواصل الرسمية التالية: الهاتف المباشر 0509996115، رقم خدمة العملاء الموحد 92000-7936، البريد الإلكتروني MSC22@OUTLOOK.SA، أو عن طريق زيارة مقر الشركة خلال الدوام الرسمي فـي جدة حي النزهة شارع حراء، أو عبر نموذج التواصل الموجود فـي صفحة \"تواصل معنا\" بالموقع الرسمي.",
    ],
  },
];

export default function PrivacyPage() {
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
          className="pointer-events-none absolute right-0 top-10 h-80 w-80 rounded-full bg-[var(--primary)] opacity-25 blur-[140px]"
        />

        <div className="container-main relative text-white">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-1.5 ring-1 ring-white/10 backdrop-blur">
              <Lock size={14} className="text-[var(--accent)]" />
              <span className="text-[11.5px] font-black tracking-wide text-white/70">
                سياسة الخصوصية
              </span>
            </div>

            <h1
              className="
                text-4xl font-medium leading-tight tracking-[-0.02em]
                sm:text-5xl md:text-[56px]
              "
            >
              خصوصيتك هي مسئوليتنا
              <span className="block text-[var(--accent)] mt-2">
                وأعلى أولوياتنا فـي مساكن الرفاهية
              </span>
            </h1>

            <p
              className="
                mt-6 text-base leading-8 text-white/65
                md:text-lg md:leading-9
              "
            >
              نوضح لك هنا بالتفصيل كيفـية جمع وحماية واستخدام البيانات الشخصية
              التي تثق بنا بها، وفقاً لقوانين المملكة العربية السعودية
              ومعايير حماية البيانات العالمية المعتمدة.
            </p>

            <div className="mx-auto mt-10 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 backdrop-blur">
              <Shield size={18} className="text-[var(--accent)]" />
              <span className="text-[13px] text-white/70">
                آخر تحديث للسياسة:
              </span>
              <span className="text-[13px] font-black tracking-tight text-white">
                {LAST_UPDATED}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* المحتوى الأساسي للسياسة */}
      <section className="section-space bg-white">
        <div className="container-main">
          <div className="mx-auto grid gap-12 lg:grid-cols-[280px_1fr]">
            {/* فهرس سريع جانبي */}
            <aside className="lg:sticky lg:top-24 h-fit hidden lg:block">
              <div
                className="
                  rounded-3xl border border-slate-200 bg-white p-5
                  shadow-[0_10px_40px_rgba(15,23,42,0.05)]
                "
              >
                <div className="mb-4 flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                    <ShieldCheck size={17} />
                  </span>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500 tracking-wide">
                      جدول المحتويات
                    </div>
                    <div className="text-[14px] font-black text-[var(--navy)]">
                      فهرس سريع
                    </div>
                  </div>
                </div>

                <ul className="space-y-1.5 text-[13px]">
                  {SECTIONS.map((s, i) => (
                    <li key={s.title}>
                      <a
                        href={`#sec-${i}`}
                        className="
                          flex items-center gap-2.5 rounded-xl px-3 py-2
                          text-slate-600 transition-all duration-150
                          hover:bg-[var(--primary)]/[0.04] hover:text-[var(--primary)]
                        "
                      >
                        <span className="font-black text-[11px] text-slate-400">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-semibold leading-tight truncate">
                          {s.title}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 pt-5 border-t border-slate-100">
                  <p className="text-[12px] leading-6 text-slate-500">
                    لمزيد من الاستفسارات الخاصة بالخصوصية يمكنك التواصل مع
                    فريق الامتثال مباشرة.
                  </p>
                </div>
              </div>
            </aside>

            {/* المقالات */}
            <div className="space-y-10 max-w-3xl mx-auto lg:mx-0">
              {SECTIONS.map((sec, i) => (
                <article
                  id={`sec-${i}`}
                  key={sec.title}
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
                        inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl
                        bg-gradient-to-br from-[var(--primary)]/15 to-[var(--accent)]/15
                        ring-1 ring-[var(--primary)]/25
                        text-[var(--primary)]
                      "
                    >
                      {i === 0 && <ShieldCheck size={20} />}
                      {i === 1 && <Database size={20} />}
                      {i === 2 && <Eye size={20} />}
                      {i === 3 && <Lock size={20} />}
                      {i === 4 && <Handshake size={20} />}
                      {i === 5 && <Database size={20} />}
                      {i === 6 && <UserCheck size={20} />}
                      {i === 7 && <Shield size={20} />}
                      {i === 8 && <ShieldCheck size={20} />}
                      {i === 9 && <Mail size={20} />}
                    </span>
                    <div className="flex-1">
                      <div className="text-[11px] font-black tracking-widest text-slate-400">
                        المادة {String(i + 1).padStart(2, "0")}
                      </div>
                      <h2
                        className="
                          mt-1.5 text-[22px] font-black leading-tight tracking-[-0.015em]
                          text-[var(--navy)] md:text-[24px]
                        "
                      >
                        {sec.title}
                      </h2>
                    </div>
                  </header>

                  <div
                    className="
                      space-y-4 text-[15px] leading-8 text-slate-700
                      md:text-[16px] md:leading-9
                      rtl:text-right
                    "
                  >
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* بطاقة تواصل الامتثال والخصوصية */}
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
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[var(--primary)] opacity-30 blur-[120px]"
            />

            <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1 text-[11px] font-black text-[var(--accent)] ring-1 ring-white/10">
                  فريق الامتثال والخصوصية
                </div>
                <h3
                  className="
                    text-2xl font-medium leading-tight tracking-[-0.02em]
                    md:text-[36px]
                  "
                >
                  لديك استفسار أو طلب بخصوص بياناتك؟
                  <span className="block text-[var(--accent)] mt-1">
                    تواصل معنا مباشرة الآن
                  </span>
                </h3>
                <p className="mt-4 text-[14px] leading-7 text-white/65 md:text-[15px]">
                  فريق الامتثال فـي مساكن الرفاهية جاهز للرد على كافة طلباتكم
                  واستفساراتكم المتعلقة بسياسة الخصوصية وحقوقكم كمالكين
                  للبيانات خلال 15 يوماً عمل كحد أقصى.
                </p>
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
                      هاتف الامتثال المباشر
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
                      بريد الامتثال الرسمي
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
