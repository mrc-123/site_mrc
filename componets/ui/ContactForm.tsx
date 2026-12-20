"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { CONTACT } from "@/lib/contact";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

type Status = "idle" | "sending" | "success" | "error";

const INITIAL: FormState = {
  fullName: "",
  email: "",
  phone: "",
  subject: "استفسار عام",
  message: "",
};

const normalizePhone = (raw: string): string =>
  raw.replace(/[\s\-()\u00A0\u200B]/g, "");

const isValidPhone = (phone: string): boolean => {
  const normalized = normalizePhone(phone);
  if (!normalized) return false;
  const digitsOnly = normalized.replace(/^\+/, "").replace(/^00/, "");
  if (!/^\d{7,15}$/.test(digitsOnly)) return false;
  if (/[٠-٩]/.test(normalized)) return false;
  return true;
};

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      next.fullName = "الرجاء إدخال الاسم الكامل (3 أحرف على الأقل)";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "الرجاء إدخال بريد إلكتروني صحيح";
    }
    if (!isValidPhone(form.phone)) {
      next.phone = "الرجاء إدخال رقم جوال صحيح (7-15 رقم)";
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = "الرجاء كتابة رسالتك بوضوح (10 أحرف على الأقل)";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    try {
      const whatsappMsg = encodeURIComponent(
        `رسالة جديدة من نموذج التواصل:\n\nالاسم: ${form.fullName}\nالبريد: ${form.email}\nالجوال: ${form.phone}\nالموضوع: ${form.subject}\n\nالرسالة:\n${form.message}`
      );
      const separator = CONTACT.whatsapp.sales.includes("?") ? "&" : "?";
      const destination = `${CONTACT.whatsapp.sales}${separator}text=${whatsappMsg}`;
      window.open(destination, "_blank", "noopener,noreferrer");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }
  const inputCls = (hasErr: boolean) =>
    `w-full rounded-none border ${
      hasErr
        ? "border-rose-300 bg-rose-50/50 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
        : "border-[var(--border)] bg-white focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
    } px-4 py-3.5 text-[14px] text-[#0b1e3a] placeholder:text-slate-400 outline-none transition-all duration-200`;

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {/* الاسم والبريد */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-fullName" className="mb-2 block text-[13px] font-bold text-slate-700">
            الاسم الكامل <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            dir="rtl"
            id="contact-fullName"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "contact-error-fullName" : undefined}
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            placeholder="مثال: أحمد محمد السعيد"
            className={inputCls(Boolean(errors.fullName))}
            disabled={status === "sending"}
          />
          {errors.fullName && (
            <p id="contact-error-fullName" className="mt-1.5 flex items-center gap-1 text-[11.5px] text-rose-600">
              <AlertCircle size={12} /> {errors.fullName}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-2 block text-[13px] font-bold text-slate-700">
            البريد الإلكتروني <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            dir="ltr"
            id="contact-email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-error-email" : undefined}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="example@email.com"
            className={inputCls(Boolean(errors.email))}
            disabled={status === "sending"}
          />
          {errors.email && (
            <p id="contact-error-email" className="mt-1.5 flex items-center gap-1 text-[11.5px] text-rose-600">
              <AlertCircle size={12} /> {errors.email}
            </p>
          )}
        </div>
      </div>

      {/* الجوال والموضوع */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="mb-2 block text-[13px] font-bold text-slate-700">
            رقم الجوال <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            dir="ltr"
            id="contact-phone"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-error-phone" : undefined}
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+966 5X XXX XXXX"
            className={inputCls(Boolean(errors.phone))}
            disabled={status === "sending"}
          />
          {errors.phone && (
            <p id="contact-error-phone" className="mt-1.5 flex items-center gap-1 text-[11.5px] text-rose-600">
              <AlertCircle size={12} /> {errors.phone}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-subject" className="mb-2 block text-[13px] font-bold text-slate-700">
            الموضوع
          </label>
          <select
            id="contact-subject"
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "contact-error-subject" : undefined}
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
            className={inputCls(false)}
            disabled={status === "sending"}
          >
            <option value="استفسار عام">استفسار عام</option>
            <option value="استفسار عن مشروع">استفسار عن مشروع</option>
            <option value="استفسار عن وحدة">استفسار عن وحدة سكنية</option>
            <option value="استفسار تمويل">استفسار تمويل</option>
            <option value="شكاوى أو مقترحات">شكاوى أو مقترحات</option>
            <option value="شراكة استثمارية">شراكة استثمارية</option>
          </select>
        </div>
      </div>

      {/* الرسالة */}
      <div>
        <label htmlFor="contact-message" className="mb-2 block text-[13px] font-bold text-slate-700">
          رسالتك <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={5}
          dir="rtl"
          id="contact-message"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-error-message" : undefined}
            value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="اكتب رسالتك هنا بوضوح، وسنرد عليك فـي أقرب وقت ممكن..."
          className={`${inputCls(Boolean(errors.message))} resize-none leading-7`}
          disabled={status === "sending"}
        />
        {errors.message && (
          <p id="contact-error-message" className="mt-1.5 flex items-center gap-1 text-[11.5px] text-rose-600">
            <AlertCircle size={12} /> {errors.message}
          </p>
        )}
      </div>

      {/* زر الإرسال + حالات النجاح والخطأ */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-[20px]">
          {status === "success" && (
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-emerald-700">
              <CheckCircle2 size={16} className="text-emerald-600" />
              رسالتك جاهزة. راجعها وأرسلها في واتساب لإتمام التواصل.
            </p>
          )}
          {status === "error" && (
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-rose-600">
              <AlertCircle size={16} />
              حدث خطأ أثناء الإرسال، يرجى المحاولة مرة أخرى.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="
            inline-flex
            min-w-[190px]
            items-center
            justify-center
            gap-2
            rounded-none
            bg-gradient-to-l
            from-[var(--primary)]
            to-[var(--accent)]
            px-7
            py-3.5
            text-[13.5px]
            font-black
            text-white
            shadow-[0_12px_30px_rgba(10,102,255,0.30)]
            transition-all
            duration-200
            hover:-translate-y-0.5
            hover:shadow-[0_18px_40px_rgba(10,102,255,0.40)]
            disabled:cursor-not-allowed
            disabled:opacity-80
            disabled:hover:translate-y-0
            touch-manipulation
          "
        >
          {status === "sending" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              جاري الإرسال...
            </>
          ) : (
            <>
              <Send size={16} />
              متابعة عبر واتساب
            </>
          )}
        </button>
      </div>
    </form>
  );
}


