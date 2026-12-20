"use client";

import { useEffect, useState } from "react";
import { Building2, Home, MapPin } from "lucide-react";

type StatCardProps = {
  value: number;
  label: string;
  icon?: "building" | "home" | "location";
  suffix?: string;
};

export default function StatCard({
  value,
  label,
  icon = "building",
  suffix = "+",
}: StatCardProps) {
  const [count, setCount] = useState(0);

  const icons = {
    building: Building2,
    home: Home,
    location: MapPin,
  };

  const Icon = icons[icon];

  useEffect(() => {
    const duration = 1200;
    const steps = 40;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;

      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div
      className="
        group relative overflow-hidden
        rounded-[var(--radius-lg)]
        bg-gradient-to-br
        from-[var(--navy)]
        to-[var(--navy-soft)]
        p-7 text-white
        shadow-[var(--shadow-md)]
        transition-all duration-300
        hover:-translate-y-1
        hover:shadow-[var(--shadow-lg)]
      "
    >
      <Icon
        className="
          absolute -bottom-7 -left-5
          h-36 w-36
          text-white opacity-[0.06]
          transition-transform duration-500
          group-hover:scale-110
        "
      />

      <div className="relative z-10">
        <div className="text-4xl font-medium">
          {count}
          {suffix}
        </div>

        <div className="mt-2 text-sm text-white/65">
          {label}
        </div>
      </div>
    </div>
  );
}