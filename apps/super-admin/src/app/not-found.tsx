import Link from "next/link";
import { NotFoundPage } from "@healthalyst/ui/components/not-found-page";
import { Wordmark } from "@healthalyst/ui/components/wordmark";
import { BRAND_HOME_LABEL, BRAND_NAME } from "~/config/brand";

export default function NotFound() {
  return (
    <NotFoundPage
      brand={
        <Wordmark
          name={BRAND_NAME}
          size="large"
          href="/dashboard"
          accessibleName={BRAND_HOME_LABEL}
          linkComponent={Link}
        />
      }
      action={<Link href="/dashboard">Go to the dashboard</Link>}
    />
  );
}
