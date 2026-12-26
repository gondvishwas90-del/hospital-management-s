import React from "react";

export function EmptyState({
  icon,
  message,
  action,
}: {
  icon: React.ReactNode;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-2 text-slate-400">{icon}</div>
      <p className="text-xs font-medium text-slate-500">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
