import type { Metadata } from "next";
import { SignIn } from "~/features/authentication";
import { readProductsFromQuery } from "~/shared/organization/utilities/read-products-from-query";

// The layout template only reaches nested routes, so this title is written in full.
export const metadata: Metadata = {
  title: { absolute: "Sign in | Okrena Health" },
};

/**
 * The hub opens on sign-in: Okrena Health registers organisations itself.
 * Product apps link here with `?product=` to be opened afterwards.
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { product } = await searchParams;
  return <SignIn requestedProductCodes={readProductsFromQuery(product)} />;
}
