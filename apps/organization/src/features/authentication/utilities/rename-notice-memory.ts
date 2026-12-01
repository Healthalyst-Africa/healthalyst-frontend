import { RENAME_NOTICE } from "~/features/authentication/config/rename-notice";

/** Whether this device has signed in since the rename. */
export function hasSignedInSinceRename(): boolean {
  try {
    return window.localStorage.getItem(RENAME_NOTICE.storageKey) !== null;
  } catch {
    // Without storage the notice keeps showing, which does no harm.
    return false;
  }
}

export function rememberSignInSinceRename(): void {
  try {
    window.localStorage.setItem(RENAME_NOTICE.storageKey, "true");
  } catch {
    // Without storage the notice shows again next time.
  }
}
