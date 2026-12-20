import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type CardProps = {
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
};

export default function Card({
  children,
  icon: Icon,
  className = "",
}: CardProps) {
  return (
    <div
      className={`
        group
        relative
        overflow-hidden
        rounded-[var(--radius-lg)]
        border border-[var(--border)]
        bg-gradient-to-br
        from-white
        via-white
        to-[var(--primary-soft)]
        p-7
        shadow-[var(--shadow-sm)]
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-[var(--shadow-md)]
        ${className}
      `}
    >
      {Icon && (
        <Icon
          className="
            pointer-events-none
            absolute
            -bottom-6
            -left-5
            h-36
            w-36
            text-[var(--primary)]
            opacity-[0.06]
            transition-transform
            duration-500
            group-hover:scale-110
          "
        />
      )}

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}