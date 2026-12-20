"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpLeft, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Logo from "@/componets/ui/Logo";
import { CONTACT } from "@/lib/contact";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/projects", label: "مشاريعنا" },
  { href: "/offers", label: "العروض" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 1000px)");
    const resize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", resize);
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", close); desktop.removeEventListener("change", resize); };
  }, [open]);

  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header data-home={pathname === "/"} className={`masaken-header ${scrolled ? "is-scrolled" : ""} ${open ? "menu-open" : ""}`}>
      <div className="header-inner">
        <Link href="/" className="header-brand" onClick={() => setOpen(false)} aria-label="مساكن الرفاهية — الرئيسية"><Logo variant="light" height={38} /><span>مساكن الرفاهية<small>للتطوير العقاري</small></span></Link>
        <nav className="header-desktop-nav" aria-label="القائمة الرئيسية">{links.map(link => <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}>{link.label}</Link>)}</nav>
        <div className="header-actions"><Link href="/contact" className="header-contact">لنبدأ الحديث <ArrowUpLeft size={18} /></Link><button ref={toggle} type="button" className="header-toggle" aria-label={open ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={open} aria-controls="header-mobile-menu" onClick={() => setOpen(!open)}><span>{open ? "إغلاق" : "القائمة"}</span>{open ? <X size={22} /> : <Menu size={22} />}</button></div>
      </div>
      {open && <div className="header-mobile-menu" id="header-mobile-menu"><div className="header-menu-caption">اكتشف مساكن <span>EXPLORE MASAKEN</span></div><nav aria-label="قائمة الجوال">{links.map((link,index) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} aria-current={isActive(link.href) ? "page" : undefined}><span className="header-menu-index">0{index+1}</span><span>{link.label}</span><ArrowUpLeft size={24} /></Link>)}</nav><a className="header-menu-phone" href={CONTACT.tel.sales}><Phone size={17} /><span dir="ltr">{CONTACT.phones.sales}</span><span>يسعدنا حديثك</span></a></div>}
    </header>
  );
}
