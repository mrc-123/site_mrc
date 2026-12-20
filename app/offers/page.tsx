import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Phone, MessageCircle, Tag, ArrowLeft } from "lucide-react";
import CTA from "@/componets/sections/CTA";
import PortfolioImage from "@/componets/ui/PortfolioImage";
import { getAllActiveOffers } from "@/lib/data/offersSupabase";
import { OFFER_TYPE_LABELS, type PromotionalOfferRecord } from "@/lib/types/project";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "العروض العقارية | مساكن الرفاهية",
  alternates: { canonical: "/offers" },
};

export const dynamic = "force-dynamic";
const sar = (value: number) => new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(value) + " ر.س";

function Offer({ offer, index }: { offer: PromotionalOfferRecord; index: number }) {
  const savings = Math.max(0, offer.originalPrice - offer.offerPrice);
  const target = offer.redirectUnitId ? `/units/${encodeURIComponent(offer.redirectUnitId)}` : offer.redirectProjectId ? `/projects/${encodeURIComponent(offer.redirectProjectId)}` : "/projects";
  const expiry = offer.validUntil ? new Date(offer.validUntil) : null;
  const whatsapp = `${CONTACT.whatsapp.sales}?text=${encodeURIComponent(`مرحبًا، أود الاستفسار عن عرض: ${offer.title}`)}`;
  return <article className="offer-spread"><div className="offer-spread-image"><PortfolioImage src={offer.coverImageUrl} title={offer.title} featured={true} /><span className="offer-type"><Tag size={14} />{OFFER_TYPE_LABELS[offer.offerType]}</span><span className="offer-index">{String(index+1).padStart(2,"0")}</span></div><div className="offer-spread-copy"><span className="offer-eyebrow">{offer.isFeatured ? "عرض مميّز / مساكن الرفاهية" : "من عروض مساكن الرفاهية"}</span><h3>{offer.title}</h3>{offer.subtitle && <p className="offer-subtitle">{offer.subtitle}</p>}{offer.shortDescription && <p className="offer-description">{offer.shortDescription}</p>}<div className="offer-price-block">{offer.offerPrice > 0 && <><span>سعر العرض</span><strong>{sar(offer.offerPrice)}</strong>{savings > 0 && <div><del>{sar(offer.originalPrice)}</del><span>توفير {sar(savings)}</span></div>}</>}{offer.cashbackAmount != null && offer.cashbackAmount > 0 && <p>استرداد نقدي {sar(offer.cashbackAmount)}</p>}{offer.monthlyInstallment != null && offer.monthlyInstallment > 0 && <p>{sar(offer.monthlyInstallment)} / شهريًا{offer.installmentMonths ? ` لمدة ${offer.installmentMonths} شهرًا` : ""}</p>}{offer.downPaymentPercent != null && <p>الدفعة الأولى {offer.downPaymentPercent}%</p>}</div>{expiry && !Number.isNaN(expiry.getTime()) && <p className="offer-expiry">يسري حتى {new Intl.DateTimeFormat("ar-SA",{dateStyle:"long",calendar:"gregory",timeZone:"Asia/Riyadh"}).format(expiry)}</p>}{offer.description && <details className="offer-terms"><summary>تفاصيل العرض وشروطه</summary><p>{offer.description}</p></details>}<div className="offer-actions"><Link href={target}>استكشف العقار <ArrowUpLeft size={18} /></Link><a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />استفسر عن العرض</a>{offer.brochureUrl && <a href={offer.brochureUrl} target="_blank" rel="noopener noreferrer">كتيّب العرض <ArrowUpLeft size={16} /></a>}</div></div></article>;
}

export default async function OffersPage() {
  let offers: PromotionalOfferRecord[] = [];
  let failed = false;
  try { offers = await getAllActiveOffers(); } catch { failed = true; }
  return <><section className="projects-page-hero offers-page-hero"><div className="projects-page-inner"><nav aria-label="مسار التصفح"><Link href="/">الرئيسية</Link><span>/</span><span>العروض</span></nav><div className="projects-page-intro"><div><p className="projects-page-kicker">اختيارات بقيمة إضافية / MASAKEN OFFERS</p><h1>خطوتك القادمة،<br /><span>بقيمة تستحق.</span></h1></div><div className="projects-page-summary"><p>اكتشف عروض مساكن الرفاهية، وتعرّف على تفاصيل كل فرصة وشروطها. فريقنا يساعدك في اختيار ما يناسبك.</p><a href="#current-offers">اكتشف العروض <ArrowDown size={18} /></a></div></div><div className="projects-page-hero-bottom"><span>تفاصيل واضحة. قرار مدروس.</span><span>{failed ? "عروض مساكن الرفاهية" : `${offers.length} عرض سارٍ`}</span><span>MORE VALUE. SAME CARE.</span></div></div><div className="projects-page-arches" aria-hidden="true"><i /><i /><i /></div></section>
    <section className="offers-collection" id="current-offers" aria-labelledby="offers-title"><div className="projects-page-inner"><div className="offers-section-heading"><div><span className="projects-browser-label">العروض الحالية</span><h2 id="offers-title">فرص تستحق أن تقترب منها.</h2></div><a href={CONTACT.tel.sales}><Phone size={16} />تحدّث مع فريقنا</a></div>{offers.length > 0 ? <div className="offers-spreads">{offers.map((offer,index) => <Offer key={offer.id} offer={offer} index={index} />)}</div> : <div className="offers-empty"><div className="offers-empty-symbol" aria-hidden="true"><Tag size={42} strokeWidth={1} /></div><div><span className="offer-eyebrow">{failed ? "نعود إليك بالتفاصيل" : "الفرصة المناسبة تستحق الانتظار"}</span><h3>{failed ? "تعذّر تحميل العروض حاليًا." : "عروضنا تتجدّد. اهتمامنا بك مستمر."}</h3><p>{failed ? "حاول مجددًا بعد قليل، أو اسأل فريقنا عن العروض المتاحة." : "لا توجد عروض سارية حاليًا. يمكنك استكشاف مشاريعنا أو التواصل معنا لمعرفة الخيارات المتاحة لك."}</p><div className="offers-empty-actions"><Link href="/projects">اكتشف مشاريعنا <ArrowLeft size={18} /></Link><a href={CONTACT.whatsapp.sales} target="_blank" rel="noopener noreferrer">اسألنا عبر واتساب <ArrowUpLeft size={18} /></a></div></div></div>}<p className="offers-disclaimer">تخضع العروض لشروطها ومددها والتوفر الفعلي. يُؤكَّد السعر والمواصفات والتفاصيل مع فريقنا قبل إتمام أي إجراء.</p></div></section><CTA /></>;
}
