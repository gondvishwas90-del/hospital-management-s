"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { AccentColor } from "@/types/hms.types";

const ACCENT_STYLES: Record<
  AccentColor,
  {
    iconWrap: string;
    subText: string;
    bottomBorder: string;
  }
> = {
  blue: {
    iconWrap: "bg-blue-50 text-blue-600",
    subText: "text-blue-600",
    bottomBorder: "border-b-[3px] border-b-blue-600",
  },
  purple: {
    iconWrap: "bg-violet-50 text-violet-600",
    subText: "text-violet-600",
    bottomBorder: "border-b-[3px] border-b-violet-600",
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-600",
    subText: "text-amber-600",
    bottomBorder: "border-b-[3px] border-b-amber-500",
  },
  green: {
    iconWrap: "bg-emerald-50 text-emerald-600",
    subText: "text-emerald-600",
    bottomBorder: "border-b-[3px] border-b-emerald-600",
  },
  sky: {
    iconWrap: "bg-blue-50 text-blue-600",
    subText: "text-blue-600",
    bottomBorder: "border-b-[3px] border-b-blue-500",
  },
  pink: {
    iconWrap: "bg-pink-50 text-pink-500",
    subText: "text-pink-500",
    bottomBorder: "border-b-[3px] border-b-pink-500",
  },
  red: {
    iconWrap: "bg-red-50 text-red-500",
    subText: "text-red-500",
    bottomBorder: "border-b-[3px] border-b-red-500",
  },
  indigo: {
    iconWrap: "bg-indigo-50 text-indigo-700",
    subText: "text-indigo-700",
    bottomBorder: "border-b-[3px] border-b-indigo-700",
  },
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  accent: AccentColor;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function KpiCard({
  label,
  value,
  sublabel,
  accent,
  icon,
  href,
  onClick,
  className,
}: KpiCardProps) {
  const style = ACCENT_STYLES[accent];
  const content = (
    <>
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          style.iconWrap
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="mt-0.5 text-2xl font-bold leading-tight text-slate-900">
          {value}
        </div>
        <div className={cn("mt-0.5 text-xs font-medium", style.subText)}>
          {sublabel}
        </div>
      </div>
    </>
  );

  const sharedClasses = cn(
    "group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md",
    style.bottomBorder,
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
