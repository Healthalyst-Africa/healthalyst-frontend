import Link from "next/link";
import { Wordmark } from "@okrenahealth/ui/components/wordmark";
import { BRAND_HOME_LABEL, BRAND_NAME } from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";

/** The company wordmark, linking home. Use `inverse` on brand-coloured panels. */
export default function OkrenaHealthBrand({
  tone = "default",
}: {
  tone?: "default" | "inverse";
}) {
  return (
    <Wordmark
      name={BRAND_NAME}
      tone={tone}
      href={ORGANIZATION_ROUTES.registration}
      accessibleName={BRAND_HOME_LABEL}
      linkComponent={Link}
    />
  );
}
