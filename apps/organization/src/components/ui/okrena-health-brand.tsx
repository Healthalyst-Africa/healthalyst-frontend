import Link from "next/link";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import {
  BRAND_HOME_LABEL,
  BRAND_LOGO_SOURCE,
  BRAND_MARK_INVERSE_SOURCE,
  BRAND_NAME,
} from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";

/**
 * The Okrena Health logo, linking home. The default tone shows the full logo
 * with the name; `inverse` shows the white mark for brand-coloured panels,
 * where the full logo's dark wordmark would not read.
 */
export default function OkrenaHealthBrand({
  tone = "default",
}: {
  tone?: "default" | "inverse";
}) {
  return (
    <BrandMark
      source={
        tone === "inverse" ? BRAND_MARK_INVERSE_SOURCE : BRAND_LOGO_SOURCE
      }
      name={BRAND_NAME}
      href={ORGANIZATION_ROUTES.home}
      accessibleName={BRAND_HOME_LABEL}
      linkComponent={Link}
    />
  );
}
