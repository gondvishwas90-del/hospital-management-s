import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Geist_Mono, Roboto } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const interFont = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const robotoFont = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

function resolveMetadataBase(): URL {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    return new URL(siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`);
  }
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    return new URL(`https://${prodHost}`);
  }
  const vercelHost = process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    return new URL(`https://${vercelHost}`);
  }
  return new URL("http://localhost:3000");
}

const SITE_TITLE = "HMS — Hospital Management System";
const SITE_DESCRIPTION =
  "Complete Hospital Management System for Reception Desk, UHID Registration, OPD Queues, IPD Wards, Billing, Pharmacy, and Laboratory.";

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: SITE_TITLE,
    template: "%s | HMS",
  },
  description: SITE_DESCRIPTION,
  applicationName: "HMS",
  openGraph: {
    type: "website",
    siteName: "HMS",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${interFont.variable} ${robotoFont.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F5F7FA] text-[#111827] font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
