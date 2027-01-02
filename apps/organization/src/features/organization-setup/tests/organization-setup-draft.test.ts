import { describe, expect, it } from "vitest";
import {
  createRegisteredDraft,
  type RegisteredBranch,
  type RegisteredOrganisation,
  type RegisteredOwner,
} from "~/features/organization-setup/utilities/organization-setup-draft";

const REGISTERED_ORGANISATION: RegisteredOrganisation = {
  legalName: "Example Clinic Limited",
  tradingName: "Example Clinic",
  type: "CLINIC",
  cacNumber: "RC1234567",
  facilityLicenceNo: "PH-123456",
  email: "admin@example.com",
  phone: "+2348031234567",
  addressLine: "1 Example Street",
  stateCode: "LA",
  lga: "Ikeja",
};

const OWNER: RegisteredOwner = {
  firstName: "Ada",
  lastName: "Example",
  email: "owner@example.com",
  phone: "+2348033334444",
};

const HEAD_OFFICE: RegisteredBranch = {
  id: "5a1b4f6e-4a7c-4c1a-9d1e-5b2a6c7d8e9f",
  name: "Head office",
  type: "CLINIC",
  addressLine: "1 Example Street",
  city: "Ikeja",
  stateCode: "LA",
  email: "head@example.com",
  phone: "+2348031234567",
  openingHours: null,
};

describe("opening setup with what registration captured", () => {
  it("fills the organisation step from the profile and the owner", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER);
    expect(draft.organisation).toMatchObject({
      legalName: "Example Clinic Limited",
      tradingName: "Example Clinic",
      facilityType: "CLINIC",
      cacNumber: "RC1234567",
      facilityLicenceNumber: "PH-123456",
      email: "admin@example.com",
      phone: "+2348031234567",
      address: "1 Example Street",
      stateCode: "LA",
      localGovernmentArea: "Ikeja",
      ownerFirstName: "Ada",
      ownerLastName: "Example",
      ownerEmail: "owner@example.com",
      ownerPhone: "+2348033334444",
    });
  });

  it("leaves a detail registration never captured blank", () => {
    const draft = createRegisteredDraft(
      { ...REGISTERED_ORGANISATION, cacNumber: null, lga: null },
      OWNER
    );
    expect(draft.organisation.cacNumber).toBe("");
    expect(draft.organisation.localGovernmentArea).toBe("");
  });

  it("fills the branches step, marking the first branch the main one", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER, [
      HEAD_OFFICE,
      {
        ...HEAD_OFFICE,
        id: "7c1b4f6e-4a7c-4c1a-9d1e-5b2a6c7d8e9f",
        name: "Lekki",
      },
    ]);
    expect(draft.branches).toHaveLength(2);
    expect(draft.branches[0]).toMatchObject({
      identifier: HEAD_OFFICE.id,
      name: "Head office",
      facilityType: "CLINIC",
      isMain: true,
      address: "1 Example Street",
      city: "Ikeja",
      stateCode: "LA",
      email: "head@example.com",
    });
    expect(draft.branches[1]).toMatchObject({ name: "Lekki", isMain: false });
  });

  it("keeps the step's own blank branch when there are none to show", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER, []);
    expect(draft.branches).toHaveLength(1);
    expect(draft.branches[0]?.name).toBe("");
    expect(draft.branches[0]?.isMain).toBe(true);
  });

  // A branch carries no licence number, so the owner still supplies it.
  it("leaves the branch licence number for the owner", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER, [
      HEAD_OFFICE,
    ]);
    expect(draft.branches[0]?.licenceNumber).toBe("");
  });

  it("reads opening hours into days with one opening and closing time", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER, [
      {
        ...HEAD_OFFICE,
        openingHours: {
          alwaysOpen: false,
          days: [
            { weekday: 1, opens: "08:00", closes: "18:00" },
            { weekday: 6, opens: "08:00", closes: "18:00" },
          ],
        },
      },
    ]);
    expect(draft.branches[0]).toMatchObject({
      operatingDays: ["MONDAY", "SATURDAY"],
      openingTime: "08:00",
      closingTime: "18:00",
    });
  });

  it("leaves the days blank for a branch open around the clock", () => {
    const draft = createRegisteredDraft(REGISTERED_ORGANISATION, OWNER, [
      { ...HEAD_OFFICE, openingHours: { alwaysOpen: true, days: [] } },
    ]);
    expect(draft.branches[0]).toMatchObject({
      operatingDays: [],
      openingTime: "",
      closingTime: "",
    });
  });
});
