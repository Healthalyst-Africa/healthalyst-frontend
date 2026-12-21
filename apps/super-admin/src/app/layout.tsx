import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Roboto } from "next/font/google";
import "@okrenahealth/ui/styles.css";
import "./globals.css";
import { ApplicationQueryProvider } from "~/infrastructure/query/query-provider";
import { StaffSessionProvider } from "~/infrastructure/auth/staff-session-provider";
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
  // Phone numbers stay plain text unless a page links them on purpose.
  formatDetection: { telephone: false },
  title: "Okrena Health Super Admin",
  description: "Internal Okrena Health organisation oversight.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: WEB_APP_CONFIGURATION.themeColour,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={robotoFont.variable}>
      <body className={robotoFont.className}>
        <ApplicationQueryProvider>
          <StaffSessionProvider>{children}</StaffSessionProvider>
          <AppStatus />
        </ApplicationQueryProvider>
      </body>
    </html>
  );
}
