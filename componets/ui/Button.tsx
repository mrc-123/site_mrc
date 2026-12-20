import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonColor =
  | "blue"
  | "navy"
  | "lightBlue"
  | "darkBlue";

type ButtonSize = "xs" | "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

const sizeMap: Record<ButtonSize, string> = {
  xs: "px-3 py-1.5 text-[11px] gap-1.5",
  sm: "px-4 py-2 text-[12px] gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-[15px] gap-2",
};

export default function Button({
  children,
  variant = "primary",
  color = "blue",
  size = "md",
  className = "",
  leftIcon,
  rightIcon,
  ...props
}: ButtonProps) {
  const sizeClasses = sizeMap[size];
  const base = `
    group
    relative
    inline-flex
    items-center
    justify-center
    overflow-hidden
    rounded-[var(--radius-md)]
    font-semibold
    transition-[transform,box-shadow,background-color,border-color,color]
    duration-200
    ease-out
    will-change-transform
    hover:-translate-y-0.5
    active:translate-y-0
    active:scale-[0.98]
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-blue-500/40
    focus-visible:ring-offset-2
    disabled:pointer-events-none
    disabled:opacity-50
    ${sizeClasses}
  `;

  const colors = {
    blue: `
      bg-[#0B5ED7]
      text-white
      hover:bg-[#084DB5]
      hover:shadow-[0_10px_30px_rgba(11,94,215,0.22)]
    `,

    navy: `
      bg-[#0B1F33]
      text-white
      hover:bg-[#102A44]
      hover:shadow-[0_10px_30px_rgba(11,31,51,0.22)]
    `,

    lightBlue: `
      bg-[#2F80ED]
      text-white
      hover:bg-[#1F6FD1]
      hover:shadow-[0_10px_30px_rgba(47,128,237,0.22)]
    `,

    darkBlue: `
      bg-[#12395F]
      text-white
      hover:bg-[#0E2E4D]
      hover:shadow-[0_10px_30px_rgba(18,57,95,0.22)]
    `,
  };

  const variants = {
    primary: colors[color],

    secondary: `
      border
      border-[var(--border-strong)]
      bg-[var(--surface)]
      text-[var(--foreground)]
      hover:border-blue-400
      hover:bg-[var(--surface-soft)]
      hover:shadow-[var(--shadow-sm)]
    `,

    ghost: `
      bg-transparent
      text-[var(--foreground)]
      hover:bg-[var(--surface-soft)]
    `,
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">
        {leftIcon ? (
          <span className="inline-flex shrink-0">{leftIcon}</span>
        ) : null}
        <span>{children}</span>
        {rightIcon ? (
          <span className="inline-flex shrink-0">{rightIcon}</span>
        ) : null}
      </span>

      {variant === "primary" && (
        <span
          aria-hidden="true"
          className="
            absolute
            inset-0
            translate-x-[-120%]
            skew-x-[-20deg]
            bg-gradient-to-r
            from-transparent
            via-white/15
            to-transparent
            transition-transform
            duration-500
            ease-out
            group-hover:translate-x-[120%]
          "
        />
      )}
    </button>
  );
}