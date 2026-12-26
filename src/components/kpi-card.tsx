"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CountUp } from "@/components/ui/fernly-primitives";
import { cn } from "@/lib/utils";
import type { AccentColor } from "@/types/hms.types";

export interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  accent?: AccentColor;
  icon: React.ReactNode;
  hero?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}

function renderAnimatedValue(val: string | number) {
  if (typeof val === "number") {
    return <CountUp value={val} />;
  }
  const match = /^([₹$]?)(\d+)(%?)$/.exec(val.trim());
  if (match) {
    return (
      <CountUp
        value={Number(match[2])}
        prefix={match[1]}
        suffix={match[3]}
      />
    );
  }
  return val;
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  hero = false,
  href,
  onClick,
  className,
}: KpiCardProps) {
  const content = (
    <div className="flex h-full w-full flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
              hero
                ? "bg-white/15 text-[#f1f8f3]"
                : "bg-[var(--fy-soft)] text-[var(--fy-text)]"
            )}
          >
            {icon}
          </div>
          <span
            className={cn(
              "text-[15px] font-medium tracking-[-0.015em]",
              hero ? "text-[#f1f8f3]" : "text-foreground"
            )}
          >
            {label}
          </span>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
            hero
              ? "bg-[#f1f8f3] text-[var(--fy-950)]"
              : "shadow-[inset_0_0_0_1.5px_currentColor] text-foreground group-hover:bg-foreground group-hover:text-card"
          )}
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-4">
        <div className="text-[36px] font-semibold leading-none tracking-[-0.04em] sm:text-[42px]">
          {renderAnimatedValue(value)}
        </div>
        <div
          className={cn(
            "mt-2 text-xs font-medium",
            hero ? "text-[#b9e6cb]" : "text-[var(--fy-text)]"
          )}
        >
          {sublabel}
        </div>
      </div>
    </div>
  );

  const sharedClasses = cn(
    "group relative flex min-h-[146px] flex-col rounded-[20px] p-5 text-left transition duration-300 hover:-translate-y-1",
    hero ? "fy-hero" : "bg-card shadow-[var(--fy-shadow)]",
    className
  );

  if (href) {
    return (
      <Link href={href} className={sharedClasses}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={sharedClasses}>
        {content}
      </button>
    );
  }
  return <div className={sharedClasses}>{content}</div>;
}
