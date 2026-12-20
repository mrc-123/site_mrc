import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Phone, Mail, MessageCircle } from "lucide-react";
import ContactForm from "@/componets/ui/ContactForm";
import Location from "@/componets/sections/Location";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = {
  title: "تواصل معنا | مساكن الرفاهية",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const channels = [
    { label: "حديث مباشر", description: "اتصل بفريقنا للاستفسار عن المشاريع", value: CONTACT.phones.sales, href: CONTACT.tel.sales, Icon: Phone },
    { label: "خدمة العملاء", description: "للمتابعة والاستفسارات والملاحظات", value: CONTACT.phones.landlineDisplay, href: CONTACT.tel.landline, Icon: Phone },
    { label: "على واتساب", description: "ابدأ محادثة في الوقت المناسب لك", value: "لنتحدث عن احتياجك", href: CONTACT.whatsapp.sales, Icon: MessageCircle },
    { label: "اكتب لنا", description: "للاستفسارات والمراسلات", value: CONTACT.email.address, href: CONTACT.email.href, Icon: Mail },
  ];
  return <><section className="projects-page-hero"><div className="projects-page-inner"><nav aria-label="مسار التصفح"><Link href="/">الرئيسية</Link><span>/</span><span>تواصل معنا</span></nav><div className="projects-page-intro"><div><p className="projects-page-kicker">نحن أقرب مما تتخيّل / LET’S TALK</p><h1>نسمع تطلّعاتك.<br /><span>ونبدأ معك.</span></h1></div><div className="projects-page-summary"><p>سؤال عن مشروع، رغبة في زيارة، أو فكرة لشراكة. اختر الطريقة الأقرب لك، ويسعدنا أن نبدأ الحديث.</p><a href="#contact-options">اختر طريقة التواصل <ArrowDown size={18} /></a></div></div><div className="projects-page-hero-bottom"><span>حديثك بداية. واهتمامنا مستمر.</span><span>مساكن الرفاهية / جدة</span><span>GOOD THINGS START HERE</span></div></div><div className="projects-page-arches" aria-hidden="true"><i /><i /><i /></div></section>
    <section className="contact-options" id="contact-options" aria-label="وسائل التواصل"><div className="projects-page-inner"><div className="contact-channels-grid">{channels.map(({label,description,value,href,Icon},index) => <a key={label} href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel={href.startsWith("https:") ? "noopener noreferrer" : undefined} className="contact-channel"><span className="contact-channel-top"><span>0{index+1} / {label}</span><Icon size={19} /></span><strong dir={index === 2 ? "rtl" : "ltr"}>{value}</strong><span className="contact-channel-bottom"><span>{description}</span><ArrowUpLeft size={20} /></span></a>)}</div></div></section>
    <section className="contact-message" aria-labelledby="contact-message-title"><div className="projects-page-inner contact-message-grid"><div className="contact-message-copy"><p className="projects-browser-label">أخبرنا بما يدور في بالك</p><h2 id="contact-message-title">لكل سؤال مساحة.<br /><span>ولكل طموح بداية.</span></h2><p>اكتب تفاصيل طلبك، لنفهم احتياجك بصورة أوضح ونبدأ معك من المكان الصحيح.</p><div className="contact-how"><span>01 / اكتب طلبك</span><span>02 / راجع الرسالة في واتساب</span><span>03 / أرسلها إلى فريق مساكن</span></div><p className="contact-form-note">النموذج يجهّز رسالتك ويفتح واتساب. راجع التفاصيل وأرسلها بنفسك لإتمام التواصل.</p></div><div className="contact-form-surface"><ContactForm /></div></div></section>
    <Location />
  </>;
}
