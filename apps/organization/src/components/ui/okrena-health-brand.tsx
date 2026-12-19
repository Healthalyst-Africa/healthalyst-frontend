import Link from "next/link";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import {
  BRAND_HOME_LABEL,
  BRAND_MARK_INVERSE_SOURCE,
  BRAND_MARK_SOURCE,
  BRAND_NAME,
} from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";

/** The Okrena Health logo, linking home. Use `inverse` on brand-coloured panels. */
export default function OkrenaHealthBrand({
  tone = "default",
}: {
  tone?: "default" | "inverse";
}) {
  return (
    <BrandMark
      source={
        tone === "inverse" ? BRAND_MARK_INVERSE_SOURCE : BRAND_MARK_SOURCE
      }
      name={BRAND_NAME}
      href={ORGANIZATION_ROUTES.registration}
      accessibleName={BRAND_HOME_LABEL}
      linkComponent={Link}
    />
  );
}
