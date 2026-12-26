"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHms } from "@/contexts/hms-context";

export default function LoginPage() {
  const router = useRouter();
  const { setSignedOut } = useHms();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0C1322] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B5FD9] text-white shadow-sm">
            <Plus className="h-6 w-6 stroke-[2.75]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">HMS</h1>
            <p className="text-xs text-slate-500">Hospital Management System</p>
          </div>
        </div>
        <p className="mt-5 text-sm text-slate-600">
          Sign in as <span className="font-medium text-slate-900">admin@hms.local</span> (Super Admin).
        </p>
        <Button
          className="mt-5 w-full py-2.5 text-sm"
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
