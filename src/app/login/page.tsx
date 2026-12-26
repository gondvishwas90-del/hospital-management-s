"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHms } from "@/contexts/hms-context";

export default function LoginPage() {
  const router = useRouter();
  const { setSignedOut, theme, accent, config } = useHms();

  return (
    <div
      className={`fy-root ${theme === "dark" ? "fy-dark" : ""} flex min-h-screen items-center justify-center bg-background p-4`}
      style={{ "--fy-a": accent } as React.CSSProperties}
    >
      <div className="w-full max-w-md rounded-[26px] bg-card p-7 shadow-[var(--fy-pop)]">
        <div className="flex items-center gap-3">
          <div className="fy-primary flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm">
            <Plus className="h-6 w-6 stroke-[2.75]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">{config.hospitalName}</h1>
            <p className="text-xs text-muted-foreground">{config.hospitalFullName}</p>
          </div>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Sign in as <span className="font-semibold text-foreground">{config.adminEmail}</span> ({config.adminRole}).
        </p>
        <Button
          className="mt-5 h-11 w-full text-sm"
          onClick={() => {
            setSignedOut(false);
            router.push("/dashboard");
          }}
        >
          Sign in to Dashboard
        </Button>
      </div>
    </div>
  );
}
