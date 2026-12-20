import Image from "next/image";

type LogoVariant = "light" | "dark";

interface LogoProps {
  /**
   * light => اللوجو أبيض (للأماكن الغامقة)
   * dark  => اللوجو بألوانه الأصلية (للأماكن الفاتحة)
   */
  variant?: LogoVariant;
  className?: string;
  /** ارتفاع اللوجو بالبكسل (العرض يحسب تلقائياً حسب النسبة) */
  height?: number;
}

/**
 * مكوّن اللوجو الذكي:
 * - يستخدم ملف اللوجو الحقيقي من /image/logo.png
 * - يُحوّل اللوجو إلى الأبيض تلقائياً في الخلفيات الداكنة (variant="light")
 * - يُبقي ألوانه الأصلية في الخلفيات الفاتحة (variant="dark")
 * - يضيف لمسة حركية خفيفة عند المرور (hover)
 */
export default function Logo({
  variant = "light",
  className = "",
  height = 36,
}: LogoProps) {
  return (
    <div
      className={`
        inline-flex
        items-center
        justify-center
        select-none
        transition-all
        duration-300
        ease-out

        group/logo
        hover:scale-[1.04]
        ${className}
      `}
      style={{ height: `${height}px` }}
    >
      {/* حاوية تحافظ على نسبة العرض إلى الارتفاع */}
      <div className="relative h-full w-auto" style={{ aspectRatio: "12 / 5" }}>
        <Image
          src="/image/logo.png"
          alt="مساكن الرفاهية للتطوير العقاري"
          fill
          sizes={`${height * 2.4}px`}
          priority
          className={`
            object-contain
            drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)]
            transition-all
            duration-300

            group-hover/logo:drop-shadow-[0_6px_18px_rgba(10,102,255,0.30)]

            ${variant === "light" ? "brightness-0 invert" : ""}
          `}
        />
      </div>
    </div>
  );
}
