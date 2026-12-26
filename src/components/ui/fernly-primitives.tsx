"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function RiseTitle({
  text,
  id,
  className,
}: {
  text: string;
  id?: string;
  className?: string;
}) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1
      id={id}
      aria-label={text}
      className={cn(
        "text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[34px]",
        className
      )}
    >
      {words.map((w, wi) => (
        <span key={wi}>
          {wi > 0 ? " " : null}
          <span
            aria-hidden="true"
            className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top"
          >
            {[...w].map((c, ci) => {
              const i = n++;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "115%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.75,
                    ease: E_P4,
                    delay: 0.03 + i * 0.018,
                  }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </h1>
  );
}

export function useCountUp(
  to: number,
  { duration = 1.0, delay = 0.2 }: { duration?: number; delay?: number } = {}
) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);

  useEffect(() => {
    if (reduce) {
      cur.current = to;
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);

  return reduce ? to : v;
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const v = useCountUp(value);
  return (
    <>
      {prefix}
      {Math.round(v)}
      {suffix}
    </>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  id,
}: {
  options: { id: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  id: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-[var(--fy-shadow)]"
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "fy-focus-in relative inline-flex h-10 flex-none items-center gap-2 whitespace-nowrap rounded-full px-[18px] text-[13.5px] font-medium transition-colors duration-200",
              on ? "text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {on ? (
              <motion.span
                layoutId={`${id}-pill`}
                className="fy-primary absolute inset-0 rounded-full"
                transition={{ type: "spring", bounce: 0, duration: 0.42 }}
              />
            ) : null}
            {o.icon ? <span className="relative">{o.icon}</span> : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function MagneticButton({
  children,
  className = "",
  variant = "primary",
  onClick,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "ghost";
  onClick?: () => void;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });

  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.2);
        my.set((e.clientY - r.top - r.height / 2) * 0.24);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={cn(
        "fy-focus inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[14px] font-medium transition-[background-color,box-shadow,color] duration-200",
        variant === "primary" ? "fy-primary" : "fy-ghost",
        className
      )}
    >
      {children}
    </motion.button>
  );
}
