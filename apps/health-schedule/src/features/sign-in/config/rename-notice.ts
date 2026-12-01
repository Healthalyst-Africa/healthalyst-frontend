/**
 * The one-time notice on the sign-in page after the move to Okrena Health.
 * Everyone signs in once more at the new address; the notice explains why
 * and stays until the person signs in successfully on this device.
 */
export const RENAME_NOTICE = {
  title: "HealthAlyst is now Okrena Health.",
  description: "Please sign in again.",
  /** Kept with the existing `healthalyst-` storage prefix on purpose. */
  storageKey: "healthalyst-renamed-sign-in-completed",
} as const;
