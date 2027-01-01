import type { Metadata } from "next";
import { SetupWelcomePage } from "~/features/organization-setup/components/setup-welcome-page";

export const metadata: Metadata = {
  title: "Welcome to HealthSchedule",
  robots: { index: false, follow: false },
};

export default function SetupWelcomeRoute() {
  return <SetupWelcomePage />;
}
