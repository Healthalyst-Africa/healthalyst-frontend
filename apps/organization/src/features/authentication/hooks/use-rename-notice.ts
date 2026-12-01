"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  hasSignedInSinceRename,
  rememberSignInSinceRename,
} from "~/features/authentication/utilities/rename-notice-memory";

const storageListeners = new Set<() => void>();

function subscribeToRenameMemory(onChange: () => void) {
  storageListeners.add(onChange);
  return () => {
    storageListeners.delete(onChange);
  };
}

/**
 * Whether to show the rename notice. It stays hidden on the server and
 * leaves for good once `isSignedIn` is true.
 */
export function useRenameNotice(isSignedIn: boolean): boolean {
  const hasSignedIn = useSyncExternalStore(
    subscribeToRenameMemory,
    hasSignedInSinceRename,
    () => true
  );

  useEffect(() => {
    if (!isSignedIn || hasSignedInSinceRename()) return;
    rememberSignInSinceRename();
    storageListeners.forEach((onChange) => onChange());
  }, [isSignedIn]);

  return !hasSignedIn && !isSignedIn;
}
