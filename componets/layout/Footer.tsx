import Link from "next/link";
import { Phone, Mail, MapPin, ArrowUp } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import Logo from "@/componets/ui/Logo";

const InstagramIcon = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YoutubeIcon = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const TikTokIcon = ({ size = 17, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const WhatsappIcon = ({ size = 17, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const footerLinks = {
  الشركة: [
    { href: "/about", label: "من نحن" },
    { href: "/projects", label: "مشاريعنا" },
    { href: "/offers", label: "العروض الحالية" },
  ],
  المساعدة: [
    { href: "/faq", label: "الأسئلة الشائعة" },
    { href: "/contact", label: "تواصل معنا" },
  ],
};

export default function Footer() {
  const socialLinks = [
    { label: "إنستغرام", href: CONTACT.social.instagram, Icon: InstagramIcon },
    { label: "يوتيوب", href: CONTACT.social.youtube, Icon: YoutubeIcon },
    { label: "تيك توك", href: CONTACT.social.tiktok, Icon: TikTokIcon },
    { label: "واتساب", href: CONTACT.whatsapp.sales, Icon: WhatsappIcon },
  ];
  return (
    <footer className="masaken-footer">
      <div className="footer-inner">
        <div className="footer-content">
          <div className="footer-brand">
            <Link href="/" className="footer-logo" aria-label="مساكن الرفاهية — الرئيسية">
              <span aria-hidden="true"><Logo variant="dark" height={40} /></span>
              <span>مساكن الرفاهية<small>للتطوير العقاري</small></span>
            </Link>
            <div className="footer-social" role="group" aria-label="حسابات التواصل الاجتماعي">
              {socialLinks.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={`${label} — يفتح في نافذة جديدة`} title={label}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <nav key={title} className="footer-navigation" aria-label={`روابط ${title}`}>
              <h2>{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}><Link href={href}>{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="footer-contact">
            <h2>بيانات التواصل</h2>
            <div className="footer-location">
              <MapPin size={16} aria-hidden="true" />
              <span>{CONTACT.address.line2}<small>{CONTACT.address.line1} · {CONTACT.address.line3}</small></span>
            </div>
            <a href={CONTACT.tel.sales}><Phone size={15} aria-hidden="true" /><span dir="ltr">{CONTACT.phones.sales}</span></a>
            <a href={CONTACT.tel.landline}><Phone size={15} aria-hidden="true" /><span dir="ltr">{CONTACT.phones.landlineDisplay}</span></a>
            <a href={CONTACT.email.href}><Mail size={15} aria-hidden="true" /><span dir="ltr">{CONTACT.email.address}</span></a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} مساكن الرفاهية. جميع الحقوق محفوظة.</p>
          <div><Link href="/privacy">سياسة الخصوصية</Link><Link href="/terms">الشروط والأحكام</Link></div>
          <a href="#" className="footer-back-top">إلى الأعلى <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
