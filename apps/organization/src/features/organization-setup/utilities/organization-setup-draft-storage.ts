import { z } from "zod";
import { ACCESS_LEVELS } from "~/features/organization-setup/config/organization-setup-options";
import type { OrganizationSetupDraft } from "~/features/organization-setup/utilities/organization-setup-draft";

/**
 * Keeps the setup wizard's later steps through a page refresh.
 *
 * The wizard asks for nine steps' worth of detail and sends none of it until
 * the owner finishes, so a refresh used to empty the lot. This holds it in
 * `sessionStorage` rather than `localStorage`: the browser clears it when the
 * tab closes, so the draft survives the refresh the owner did not mean to make
 * without outliving their visit on a shared computer.
 *
 * Steps 1 and 2 are left out on purpose. Registration captured them, the
 * wizard reads them back from the organisation profile on every load, and
 * saving a copy here would let a stale one shadow the real thing.
 *
 * The staff and partners steps name real people and carry their email
 * addresses, which is why this is scoped to one organisation, dropped when
 * setup finishes, and never written to `localStorage`.
 */
const STORAGE_KEY_PREFIX = "organization-setup-draft";

export function setupDraftStorageKey(organizationId: string) {
  return `${STORAGE_KEY_PREFIX}:${organizationId}`;
}

const accessLevelValues = ACCESS_LEVELS.map((level) => level.value);

/**
 * The saved shape, checked loosely on the way back in. The step schemas
 * themselves refuse a half-finished answer, which is exactly what a draft is,
 * so this checks the types and leaves the judging to the step.
 */
const savedDraftSchema = z.object({
  departments: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      description: z.string(),
      isStandard: z.boolean(),
      selected: z.boolean(),
      delivery: z.string(),
      branchIdentifiers: z.array(z.string()),
    })
  ),
  wards: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      wardType: z.string(),
      bedCount: z.string(),
      layout: z.string(),
    })
  ),
  services: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      departmentIdentifier: z.string(),
      price: z.string(),
    })
  ),
  roles: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      description: z.string(),
      isStandard: z.boolean(),
      access: z.record(z.string(), z.enum(accessLevelValues)),
    })
  ),
  staff: z.array(
    z.object({
      identifier: z.string(),
      title: z.string(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string(),
      departmentIdentifier: z.string(),
      roleIdentifier: z.string(),
      branchIdentifier: z.string(),
    })
  ),
  registrationNumber: z.object({
    organizationPrefix: z.string(),
    branchPrefix: z.string(),
    numberLength: z.string(),
    separator: z.string(),
    nextNumber: z.string(),
  }),
  insurers: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      paymentArrangement: z.string(),
      branchIdentifiers: z.array(z.string()),
      contactName: z.string(),
      email: z.string(),
      phone: z.string(),
    })
  ),
  partners: z.array(
    z.object({
      identifier: z.string(),
      name: z.string(),
      partnerType: z.string(),
      arrangement: z.string(),
      servicesProvided: z.string(),
      address: z.string(),
      branchIdentifiers: z.array(z.string()),
      contactName: z.string(),
      email: z.string(),
      phone: z.string(),
    })
  ),
});

/** The steps this keeps: everything the owner types in from step 3 onwards. */
export type SavedDraftSections = z.infer<typeof savedDraftSchema>;

function readStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    // Storage turned off for this site.
    return null;
  }
}

/** The saved steps, or null when there is nothing usable to restore. */
export function readSavedDraft(storageKey: string): SavedDraftSections | null {
  const storage = readStorage();
  if (!storage) return null;
  try {
    const saved = storage.getItem(storageKey);
    if (!saved) return null;
    const parsed = savedDraftSchema.safeParse(JSON.parse(saved));
    return parsed.success ? parsed.data : null;
  } catch {
    // Unreadable or not ours — start the owner off fresh.
    return null;
  }
}

export function saveDraft(storageKey: string, draft: OrganizationSetupDraft) {
  const storage = readStorage();
  if (!storage) return;
  const sections: SavedDraftSections = {
    departments: draft.departments,
    wards: draft.wards,
    services: draft.services,
    roles: draft.roles,
    staff: draft.staff,
    registrationNumber: draft.registrationNumber,
    insurers: draft.insurers,
    partners: draft.partners,
  };
  try {
    storage.setItem(storageKey, JSON.stringify(sections));
  } catch {
    // Out of room, or storage turned off: the draft simply does not survive.
  }
}

/**
 * Drops branch references the restored steps no longer have a branch for.
 *
 * Steps 3 to 9 point at branches by identifier, but step 2 is not saved: a
 * branch the owner added themselves is handed a fresh identifier each load, so
 * a saved department could otherwise come back pointing at a branch that is no
 * longer there.
 */
export function withKnownBranches(
  saved: SavedDraftSections,
  branchIdentifiers: string[]
): SavedDraftSections {
  const known = new Set(branchIdentifiers);
  const keepKnown = (identifiers: string[]) =>
    identifiers.filter((identifier) => known.has(identifier));
  const isKnown = (identifier: string) =>
    known.has(identifier) ? identifier : "";

  return {
    ...saved,
    departments: saved.departments.map((department) => ({
      ...department,
      branchIdentifiers: keepKnown(department.branchIdentifiers),
    })),
    staff: saved.staff.map((member) => ({
      ...member,
      branchIdentifier: isKnown(member.branchIdentifier),
    })),
    insurers: saved.insurers.map((insurer) => ({
      ...insurer,
      branchIdentifiers: keepKnown(insurer.branchIdentifiers),
    })),
    partners: saved.partners.map((partner) => ({
      ...partner,
      branchIdentifiers: keepKnown(partner.branchIdentifiers),
    })),
  };
}

export function clearSavedDraft(storageKey: string) {
  const storage = readStorage();
  if (!storage) return;
  try {
    storage.removeItem(storageKey);
  } catch {
    // Nothing to do.
  }
}
