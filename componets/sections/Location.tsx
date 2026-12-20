import { MapPin, Phone, ArrowUpLeft } from "lucide-react";
import { CONTACT } from "@/lib/contact";

const mapUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15667.872982049157!2d39.1647707!3d21.6137443!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x15c3d1b850a71201%3A0x6a38c41357e35bff!2z2KXYr9in2LHYqSDYtNix2YPYqSDZhdiz2KfZg9mGINin2YTYsdmB2KfZh9mK2Kkg2YTZhNmF2YLYp9mI2YTYp9iqINin2YTYudin2YXYqQ!5e1!3m2!1sar!2ssa!4v1793897259115!5m2!1sar!2ssa";

export default function Location() {
  return (
    <section className="masaken-location" aria-labelledby="location-title">
      <div className="location-inner">
        <div className="location-copy"><p className="location-kicker">06 / تفضّل بزيارتنا</p><h2 id="location-title">نلتقي هنا.<br /><span>ونخطّط لما هو قادم.</span></h2><p className="location-description">يسعدنا لقاؤك والحديث عن تطلعاتك. تواصل معنا لتنسيق زيارتك إلى مكتب مساكن الرفاهية.</p><div className="location-address"><MapPin size={21} /><div><strong>{CONTACT.address.line2}</strong><span>{CONTACT.address.line1} · {CONTACT.address.line3}</span></div></div><a className="location-call" href={CONTACT.tel.sales}><Phone size={16} /><span>نسّق زيارتك معنا</span><ArrowUpLeft size={19} /></a></div>
        <div className="location-map"><iframe src={mapUrl} title="موقع مكتب مساكن الرفاهية على خرائط Google" width="600" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /><span className="location-map-caption">مساكن الرفاهية / جدة</span></div>
      </div>
    </section>
  );
}
