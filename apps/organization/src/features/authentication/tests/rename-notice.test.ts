import { afterEach, describe, expect, it, vi } from "vitest";
import {
  hasSignedInSinceRename,
  rememberSignInSinceRename,
} from "~/features/authentication/utilities/rename-notice-memory";

describe("the rename notice", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows until the first successful sign-in on this device", () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (name: string) => stored.get(name) ?? null,
        setItem: (name: string, value: string) => stored.set(name, value),
      },
    });
    expect(hasSignedInSinceRename()).toBe(false);
    rememberSignInSinceRename();
    expect(hasSignedInSinceRename()).toBe(true);
  });

  it("keeps showing when storage is unavailable", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("Storage is blocked");
        },
        setItem: () => {
          throw new Error("Storage is blocked");
        },
      },
    });
    expect(hasSignedInSinceRename()).toBe(false);
    expect(() => rememberSignInSinceRename()).not.toThrow();
  });
});
