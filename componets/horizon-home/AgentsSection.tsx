import { Mail, MessageCircle, Phone, PhoneCall, ArrowUpLeft } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import ScrollReveal from "./ScrollReveal";

const channels = [
  { name: "المبيعات", detail: CONTACT.phones.sales, href: CONTACT.tel.sales, Icon: PhoneCall, external: false },
  { name: "خدمة العملاء", detail: CONTACT.phones.landlineDisplay, href: CONTACT.tel.landline, Icon: Phone, external: false },
  { name: "البريد الإلكتروني", detail: CONTACT.email.address, href: CONTACT.email.href, Icon: Mail, external: false },
  { name: "واتساب", detail: CONTACT.phones.sales, href: CONTACT.whatsapp.sales, Icon: MessageCircle, external: true },
];

export default function AgentsSection() {
  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="container-custom">
        <ScrollReveal>
          <h2 className="text-[28px] sm:text-[36px] font-bold tracking-tight">فريق مساكن بخدمتك</h2>
          <p className="text-[14px] text-[#595959] mt-1 mb-8">اختر طريقة التواصل المناسبة لاستفسارك.</p>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {channels.map(({ name, detail, href, Icon, external }, index) => (
            <ScrollReveal key={name} distance={20} delay={index * 80} duration={550}>
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
                className="group flex flex-col bg-white border border-[#E5E5E5] rounded-lg overflow-hidden hover:border-[#AAA]">
                <div className="grid place-items-center min-h-28 bg-[#F6F6F4]"><Icon size={31} strokeWidth={1.3} /></div>
                <div className="p-4"><strong className="flex justify-between items-center gap-2">{name}<ArrowUpLeft size={17} /></strong>
                  <bdi className="text-xs text-[#595959] break-all">{detail}</bdi>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
