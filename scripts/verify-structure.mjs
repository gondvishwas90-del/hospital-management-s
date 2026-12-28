import fs from "node:fs";
import path from "node:path";

const requiredDirs = [
  ".agents",
  ".agents/rules",
  "docs/architecture",
  "docs/frontend",
  "docs/shared",
  "docs/tasks",
  "e2e",
  "public",
  "scripts",
  "src/app/dashboard",
  "src/features/billing",
  "src/features/dashboard",
  "src/features/doctor",
  "src/features/ipd",
  "src/features/laboratory",
  "src/features/pharmacy",
  "src/features/reception",
  "src/features/reports",
  "src/features/setup",
  "src/components/ui",
  "src/components/shared",
  "src/components/data-table",
  "src/components/forms",
  "src/components/metrics",
  "src/contexts",
  "src/hooks",
  "src/lib/api",
  "src/lib/config",
  "src/types",
];

const missing = requiredDirs.filter(
  (dir) => !fs.existsSync(path.join(process.cwd(), dir))
);

if (missing.length > 0) {
  console.error("Missing required directories:", missing);
  process.exit(1);
}

console.log("HMS directory structure verified successfully.");
