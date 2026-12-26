import React from "react";
import { cn } from "@/lib/utils";

export function FormSection({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-4 border-t border-border pt-6 first:border-t-0 first:pt-0", className)}>
      <div className="flex items-center gap-2 text-sm font-bold text-foreground">
        {icon && <span className="text-[var(--fy-mark)]">{icon}</span>}
        <span>{title}</span>
      </div>
      {children}
    </section>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "—",
  className,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string } | string>;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)]"
      >
        {placeholder !== "" && <option value="">{placeholder}</option>}
        {options.map((opt) =>
          typeof opt === "string" ? (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ) : (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          )
        )}
      </select>
    </div>
  );
}
