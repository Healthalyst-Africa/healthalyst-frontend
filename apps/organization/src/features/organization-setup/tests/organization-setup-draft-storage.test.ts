import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  clearSavedDraft,
  readSavedDraft,
  saveDraft,
  setupDraftStorageKey,
  withKnownBranches,
} from "~/features/organization-setup/utilities/organization-setup-draft-storage";
import { createEmptyDraft } from "~/features/organization-setup/utilities/organization-setup-draft";

/** Enough of the Storage interface for the utility under test. */
function createStorageStub() {
  const entries = new Map<string, string>();
  return {
    entries,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => void entries.set(key, value),
    removeItem: (key: string) => void entries.delete(key),
  };
}

let sessionStorageStub: ReturnType<typeof createStorageStub>;
let localStorageStub: ReturnType<typeof createStorageStub>;

beforeEach(() => {
  sessionStorageStub = createStorageStub();
  localStorageStub = createStorageStub();
  Object.defineProperty(globalThis, "window", {
    value: {
      sessionStorage: sessionStorageStub,
      localStorage: localStorageStub,
    },
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

const STORAGE_KEY = setupDraftStorageKey("organisation-1");

describe("setupDraftStorageKey", () => {
  it("gives each organisation its own key", () => {
    expect(setupDraftStorageKey("organisation-1")).not.toEqual(
      setupDraftStorageKey("organisation-2")
    );
  });
});

describe("saveDraft", () => {
  it("brings back the later steps the owner filled in", () => {
    const draft = createEmptyDraft();
    draft.wards[0]!.name = "Maternity";
    draft.wards[0]!.bedCount = "12";
    draft.staff[0]!.firstName = "Ada";
    draft.staff[0]!.email = "ada@example.com";
    draft.registrationNumber.organizationPrefix = "MTH";

    saveDraft(STORAGE_KEY, draft);
    const restored = readSavedDraft(STORAGE_KEY);

    expect(restored?.wards[0]?.name).toBe("Maternity");
    expect(restored?.wards[0]?.bedCount).toBe("12");
    expect(restored?.staff[0]?.firstName).toBe("Ada");
    expect(restored?.registrationNumber.organizationPrefix).toBe("MTH");
  });

  it("keeps the draft out of localStorage, which outlives the visit", () => {
    saveDraft(STORAGE_KEY, createEmptyDraft());

    expect(sessionStorageStub.entries.size).toBe(1);
    expect(localStorageStub.entries.size).toBe(0);
  });

  it("leaves out the steps the organisation profile already supplies", () => {
    const draft = createEmptyDraft();
    draft.organisation.legalName = "Midas Touch Hospital";
    draft.branches[0]!.name = "Head office";

    saveDraft(STORAGE_KEY, draft);
    const saved = JSON.parse(sessionStorageStub.getItem(STORAGE_KEY) ?? "{}");

    expect(Object.keys(saved)).toEqual([
      "departments",
      "wards",
      "services",
      "roles",
      "staff",
      "registrationNumber",
      "insurers",
      "partners",
    ]);
    expect(sessionStorageStub.getItem(STORAGE_KEY)).not.toContain(
      "Midas Touch Hospital"
    );
  });

  it("writes nothing when the page has no storage", () => {
    Reflect.deleteProperty(globalThis, "window");

    expect(() => saveDraft(STORAGE_KEY, createEmptyDraft())).not.toThrow();
  });
});

describe("readSavedDraft", () => {
  it("returns nothing when the owner has saved nothing", () => {
    expect(readSavedDraft(STORAGE_KEY)).toBeNull();
  });

  it("returns nothing for another organisation's draft", () => {
    saveDraft(STORAGE_KEY, createEmptyDraft());

    expect(readSavedDraft(setupDraftStorageKey("organisation-2"))).toBeNull();
  });

  it("starts fresh rather than restoring something unreadable", () => {
    sessionStorageStub.setItem(STORAGE_KEY, "{ not json");

    expect(readSavedDraft(STORAGE_KEY)).toBeNull();
  });

  it("starts fresh when the saved shape is not the one we wrote", () => {
    sessionStorageStub.setItem(
      STORAGE_KEY,
      JSON.stringify({ wards: "not a list" })
    );

    expect(readSavedDraft(STORAGE_KEY)).toBeNull();
  });
});

describe("clearSavedDraft", () => {
  it("takes the owner's staff and partner contacts off the computer", () => {
    saveDraft(STORAGE_KEY, createEmptyDraft());
    clearSavedDraft(STORAGE_KEY);

    expect(readSavedDraft(STORAGE_KEY)).toBeNull();
  });
});

describe("withKnownBranches", () => {
  it("drops a branch the owner's draft no longer has", () => {
    const draft = createEmptyDraft();
    draft.departments[0]!.branchIdentifiers = ["branch-gone", "branch-here"];
    draft.staff[0]!.branchIdentifier = "branch-gone";
    draft.partners[0]!.branchIdentifiers = ["branch-here"];
    saveDraft(STORAGE_KEY, draft);

    const restored = withKnownBranches(readSavedDraft(STORAGE_KEY)!, [
      "branch-here",
    ]);

    expect(restored.departments[0]?.branchIdentifiers).toEqual(["branch-here"]);
    expect(restored.staff[0]?.branchIdentifier).toBe("");
    expect(restored.partners[0]?.branchIdentifiers).toEqual(["branch-here"]);
  });

  it("keeps every branch that is still there", () => {
    const draft = createEmptyDraft();
    draft.insurers[0]!.branchIdentifiers = ["one", "two"];
    saveDraft(STORAGE_KEY, draft);

    const restored = withKnownBranches(readSavedDraft(STORAGE_KEY)!, [
      "one",
      "two",
    ]);

    expect(restored.insurers[0]?.branchIdentifiers).toEqual(["one", "two"]);
  });
});
