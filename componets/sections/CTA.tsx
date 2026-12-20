import { Phone, Mail, ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";

export default function CTA() {
  return (
    <section className="masaken-conversation" aria-labelledby="conversation-title">
      <div className="conversation-architecture" aria-hidden="true"><span /><span /><span /></div>
      <div className="conversation-inner">
        <div className="conversation-kicker"><span>05 / خطوتك القادمة</span><span>YOUR NEXT CHAPTER</span></div>
        <div className="conversation-main">
          <div className="conversation-copy"><p className="conversation-eyebrow">كل بداية جميلة، تبدأ بحديث.</p><h2 id="conversation-title">تخيّل حياتك هنا.<br /><span>ولنبدأ من هناك.</span></h2><p className="conversation-description">مسكنك الأول، مساحة لعائلتك، أو خطوتك الاستثمارية القادمة. أخبرنا بما تبحث عنه، ولنكتشف معًا ما يناسبك.</p></div>
          <Link href="/contact" className="conversation-invitation"><span className="conversation-invitation-top">مساكن الرفاهية / لنبدأ الحديث</span><ArrowUpLeft size={76} strokeWidth={1} /><span className="conversation-invitation-label">تحدّث مع فريقنا</span><span className="conversation-invitation-note">خطوتك الأولى نحو مسكنك القادم</span></Link>
        </div>
        <div className="conversation-channels">
          <a href={CONTACT.tel.sales}><span className="conversation-channel-label"><Phone size={14} />التواصل المباشر</span><span className="conversation-channel-value" dir="ltr">{CONTACT.phones.sales}<ArrowUpLeft size={19} /></span></a>
          <a href={CONTACT.tel.landline}><span className="conversation-channel-label"><Phone size={14} />خدمة العملاء</span><span className="conversation-channel-value" dir="ltr">{CONTACT.phones.landlineDisplay}<ArrowUpLeft size={19} /></span></a>
          <a href={CONTACT.email.href}><span className="conversation-channel-label"><Mail size={14} />اكتب لنا</span><span className="conversation-channel-value conversation-email" dir="ltr">{CONTACT.email.address}<ArrowUpLeft size={19} /></span></a>
        </div>
      </div>
    </section>
  );
}
