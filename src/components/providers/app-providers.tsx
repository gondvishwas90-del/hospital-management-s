"use client";

import React from "react";
import { Agentation } from "agentation";
import { HmsProvider } from "@/contexts/hms-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <HmsProvider>
      {children}
      {process.env.NODE_ENV === "development" && (
        <Agentation endpoint="http://localhost:4747" />
      )}
    </HmsProvider>
  );
}
