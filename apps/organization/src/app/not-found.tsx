import type { Metadata } from "next";
import Link from "next/link";
import { NotFoundPage } from "@okrenahealth/ui/components/not-found-page";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import {
  BRAND_HOME_LABEL,
  BRAND_MARK_SOURCE,
  BRAND_NAME,
} from "~/config/brand";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <NotFoundPage
      brand={
        <BrandMark
          source={BRAND_MARK_SOURCE}
          name={BRAND_NAME}
          size="large"
          href="/"
          accessibleName={BRAND_HOME_LABEL}
          linkComponent={Link}
        />
      }
      action={<Link href="/">Go to the home page</Link>}
    />
  );
}
