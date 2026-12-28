import React, { Suspense } from "react";
import { PreferencesModule } from "./_components/preferences-module";

async function PreferencesContent({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const params = await searchParams;
  return <PreferencesModule initialSection={params.section} />;
}

export default function PreferencesPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <PreferencesContent searchParams={searchParams} />
    </Suspense>
  );
}
