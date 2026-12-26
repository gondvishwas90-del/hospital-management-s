import React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary: "fy-primary",
    secondary: "fy-ghost",
    ghost: "text-muted-foreground hover:bg-[var(--fy-soft)] hover:text-foreground",
    danger:
      "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)] shadow-[inset_0_0_0_1px_currentColor] hover:brightness-95",
  };
  const sizeClasses: Record<ButtonSize, string> = {
    sm: "h-8 rounded-full px-3.5 text-xs",
    md: "h-10 rounded-full px-5 text-[13.5px]",
  };

  return (
    <button
      type={type}
      className={cn(
        "fy-focus inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
