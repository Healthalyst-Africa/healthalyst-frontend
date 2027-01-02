import type { Metadata, Viewport } from "next";
import type React from "react";
import { Roboto } from "next/font/google";
import "@okrenahealth/ui/styles.css";
import "./globals.css";
import { ToastRegion } from "@okrenahealth/ui/components/toast-region";
import { PlatformSessionProvider } from "~/infrastructure/auth/platform-session-provider";
import { ApplicationQueryProvider } from "~/infrastructure/query/query-provider";
import { WEB_APP_CONFIGURATION } from "~/config/web-app";
import { AppStatus } from "~/infrastructure/pwa/app-status";

// Roboto sets every text, as on the marketing website: regular for body
// text, medium for labels and buttons, bold for headings.
const robotoFont = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: WEB_APP_CONFIGURATION.name,
  appleWebApp: {
    capable: true,
    title: WEB_APP_CONFIGURATION.shortName,
    statusBarStyle: "default",
  },
  icons: { apple: "/icons/apple-touch-icon.png" },
  // Phone numbers stay plain text unless a page links them on purpose.
  formatDetection: { telephone: false },
  title: "HealthSchedule | Okrena Health",
  description:
    "Patient scheduling and clinical operations for hospitals and clinics, part of Okrena Health.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: WEB_APP_CONFIGURATION.themeColour,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={robotoFont.variable}>
      <body className={robotoFont.className}>
        <ApplicationQueryProvider>
          <PlatformSessionProvider>{children}</PlatformSessionProvider>
          <ToastRegion />
          <AppStatus />
        </ApplicationQueryProvider>
      </body>
    </html>
  );
}
