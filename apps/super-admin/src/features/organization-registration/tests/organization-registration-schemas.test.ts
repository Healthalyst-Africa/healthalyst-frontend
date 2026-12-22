import { describe, expect, it } from "vitest";
import {
  createdOrganizationSchema,
  differentOwnerFormSchema,
  organizationRegistrationFormSchema,
  toCreateOrganizationRequest,
} from "~/features/organization-registration/schemas/organization-registration-schemas";

const ALL_CHECKED = {
  cacVerified: true,
  facilityLicenceVerified: true,
  addressPlausible: true,
  duplicateChecked: true,
};

/** A branch row as the Branches step sends it before anything is typed in. */
const BLANK_BRANCH = {
  name: "",
  addressLine: "",
  stateCode: "",
  lga: "",
  email: "",
  phone: "",
};

const COMPLETE_FORM = {
  legalName: "  Example Clinic Limited ",
  tradingName: "",
  type: "CLINIC",
  cacNumber: "RC1234567",
  facilityLicenceNo: "",
  email: "admin@example.com",
  phone: "0803 123 4567",
  addressLine: "1 Example Street",
  city: "Ikeja",
  stateCode: "LA",
  lga: "",
  products: ["HEALTHSCHEDULE"],
  ownerFirstName: "Ada",
  ownerLastName: "Example",
  ownerEmail: "owner@example.com",
  ownerPhone: "",
  checklist: ALL_CHECKED,
  note: "",
};

describe("registering an organisation", () => {
  it("shapes a complete form into the Platform API body", () => {
    const result = organizationRegistrationFormSchema.safeParse(COMPLETE_FORM);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(toCreateOrganizationRequest(result.data)).toEqual({
      organization: {
        legalName: "Example Clinic Limited",
        type: "CLINIC",
        email: "admin@example.com",
        phone: "+2348031234567",
        addressLine: "1 Example Street",
        city: "Ikeja",
        stateCode: "LA",
        cacNumber: "RC1234567",
      },
      products: ["HEALTHSCHEDULE"],
      owner: {
        firstName: "Ada",
        lastName: "Example",
        email: "owner@example.com",
      },
      checklist: ALL_CHECKED,
    });
  });

  it("sends the branches the Branches step captured", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      branches: [
        {
          name: " Head office ",
          type: "CLINIC",
          addressLine: "1 Example Street",
          stateCode: "LA",
          lga: "Ikeja",
          email: "head@example.com",
          phone: "0803 123 4567",
        },
      ],
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(toCreateOrganizationRequest(result.data).branches).toEqual([
      {
        name: "Head office",
        type: "CLINIC",
        addressLine: "1 Example Street",
        stateCode: "LA",
        lga: "Ikeja",
        email: "head@example.com",
        phone: "+2348031234567",
      },
    ]);
  });

  it("leaves branches out when the step was skipped", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      branches: [],
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(toCreateOrganizationRequest(result.data)).not.toHaveProperty(
      "branches"
    );
  });

  it("refuses two branches with the same name", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      branches: [
        { ...BLANK_BRANCH, name: "Head office" },
        { ...BLANK_BRANCH, name: " head OFFICE " },
      ],
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0]?.message).toBe(
      "Give each branch a different name."
    );
  });

  it("refuses until every check is confirmed", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      checklist: { ...ALL_CHECKED, duplicateChecked: false },
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["checklist"]);
  });

  it("explains each missing or malformed field", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      legalName: "",
      type: "",
      cacNumber: "12",
      phone: "12345",
      products: [],
      ownerEmail: "not an email",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => String(issue.path[0]))).toEqual([
      "legalName",
      "type",
      "cacNumber",
      "phone",
      "products",
      "ownerEmail",
    ]);
  });

  it("allows no more than three products", () => {
    const result = organizationRegistrationFormSchema.safeParse({
      ...COMPLETE_FORM,
      products: [
        "HEALTHSCHEDULE",
        "LABCONNECT",
        "PHARMADESK",
        "HEALTHSCHEDULE",
      ],
    });
    expect(result.success).toBe(false);
  });

  it("reads the created organisation and its owner's invitation", () => {
    const created = createdOrganizationSchema.safeParse({
      id: "3f1b4f6e-4a7c-4c1a-9d1e-5b2a6c7d8e9f",
      status: "ACTIVE",
      version: 1,
      branches: [
        { id: "5a1b4f6e-4a7c-4c1a-9d1e-5b2a6c7d8e9f", name: "Head office" },
      ],
      ownerInvitation: {
        id: "6b1b4f6e-4a7c-4c1a-9d1e-5b2a6c7d8e9f",
        firstName: "Ada",
        lastName: "Example",
        email: "owner@example.com",
        status: "PENDING",
        expiresAt: "2026-12-26T10:00:00.000Z",
        sendCount: 1,
        createdAt: "2026-12-19T10:00:00.000Z",
      },
    });
    expect(created.success).toBe(true);
  });
});

describe("inviting a different owner", () => {
  it("needs a name, an email address and a reason", () => {
    const result = differentOwnerFormSchema.safeParse({
      firstName: "",
      lastName: "Example",
      email: "owner@example.com",
      phone: "",
      reason: "typo",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => String(issue.path[0]))).toEqual([
      "firstName",
      "reason",
    ]);
  });

  it("accepts a corrected email address with a reason", () => {
    const result = differentOwnerFormSchema.safeParse({
      firstName: "Ada",
      lastName: "Example",
      email: "ada@example.com",
      phone: "+2348031234567",
      reason: "The email address was mistyped.",
    });
    expect(result.success).toBe(true);
    expect(result.data?.phone).toBe("+2348031234567");
  });
});
