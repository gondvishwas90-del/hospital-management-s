"use client";

import React from "react";
import { HmsProvider } from "@/contexts/hms-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <HmsProvider>{children}</HmsProvider>;
}
