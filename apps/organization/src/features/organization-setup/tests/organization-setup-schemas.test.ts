import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  branchesStepSchema,
  departmentsStepSchema,
  organisationStepSchema,
  partnersStepSchema,
  registrationNumberStepSchema,
  servicesStepSchema,
  staffStepSchema,
  wardsStepSchema,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import {
  collectFieldErrors,
  createEmptyDraft,
  createEmptyInsurer,
  createEmptyPartner,
  createSampleDraft,
  describeRegistrationNumber,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";

function errorsFor<Values>(result: z.ZodSafeParseResult<Values>) {
  return result.success ? {} : collectFieldErrors(result.error);
}

describe("organisation setup schemas", () => {
  it("accepts every step of the sample organisation", () => {
    const sample = createSampleDraft();
    // The sample leaves the local government area for the person to choose.
    const organisation = {
      ...sample.organisation,
      localGovernmentArea: "Mushin",
    };

    expect(organisationStepSchema.safeParse(organisation).success).toBe(true);
    expect(
      branchesStepSchema.safeParse({ branches: sample.branches }).success
    ).toBe(true);
    expect(
      departmentsStepSchema.safeParse({ departments: sample.departments })
        .success
    ).toBe(true);
    expect(wardsStepSchema.safeParse({ wards: sample.wards }).success).toBe(
      true
    );
    expect(
      servicesStepSchema.safeParse({ services: sample.services }).success
    ).toBe(true);
    expect(staffStepSchema.safeParse({ staff: sample.staff }).success).toBe(
      true
    );
    expect(
      registrationNumberStepSchema.safeParse(sample.registrationNumber).success
    ).toBe(true);
    expect(
      partnersStepSchema.safeParse({
        insurers: sample.insurers,
        partners: sample.partners,
      }).success
    ).toBe(true);
  });

  it("asks only for the HMO and partner fields the design marks", () => {
    const errors = errorsFor(
      partnersStepSchema.safeParse({
        insurers: [createEmptyInsurer()],
        partners: [createEmptyPartner()],
      })
    );

    // The three the Figma design draws an asterisk against.
    expect(errors["insurers.0.name"]).toBe(
      "Enter the HMO or insurance provider's name."
    );
    expect(errors["partners.0.servicesProvided"]).toBe(
      "Enter the services they provide."
    );
    expect(errors["partners.0.address"]).toBe("Enter the partner's address.");

    // Everything else on this step may be left blank.
    for (const field of [
      "insurers.0.paymentArrangement",
      "insurers.0.branchIdentifiers",
      "partners.0.name",
      "partners.0.partnerType",
      "partners.0.arrangement",
      "partners.0.branchIdentifiers",
    ]) {
      expect(errors[field]).toBeUndefined();
    }
  });

  it("names every missing required organisation field", () => {
    const errors = errorsFor(
      organisationStepSchema.safeParse(createEmptyDraft().organisation)
    );

    expect(errors.legalName).toBe("Enter the registered organisation name.");
    expect(errors.operatingDays).toBe("Choose at least one day it is open.");
    // The trading name and owner's phone are not required.
    expect(errors.tradingName).toBeUndefined();
    expect(errors.ownerPhone).toBeUndefined();
  });

  it("accepts Nigerian phone numbers written locally or internationally", () => {
    const organisation = {
      ...createSampleDraft().organisation,
      localGovernmentArea: "Mushin",
    };
    for (const phone of ["08031234567", "+2348031234567"]) {
      expect(
        organisationStepSchema.safeParse({ ...organisation, phone }).success
      ).toBe(true);
    }
    const errors = errorsFor(
      organisationStepSchema.safeParse({ ...organisation, phone: "12345" })
    );
    expect(errors.phone).toBe(
      "Enter a Nigerian phone number, like 08012345678."
    );
  });

  it("needs exactly one main branch", () => {
    const branches = createSampleDraft().branches.map((branch) => ({
      ...branch,
      isMain: false,
    }));
    const result = branchesStepSchema.safeParse({ branches });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(collectFieldErrors(result.error).branches).toBe(
        "Choose one branch as the main branch."
      );
    }
  });

  it("asks how a chosen department is provided, and needs one chosen", () => {
    const departments = createEmptyDraft().departments;
    const noneChosen = departmentsStepSchema.safeParse({ departments });
    expect(noneChosen.success).toBe(false);

    const chosenWithoutDelivery = departments.map((department, index) => ({
      ...department,
      selected: index === 0,
    }));
    const result = departmentsStepSchema.safeParse({
      departments: chosenWithoutDelivery,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(collectFieldErrors(result.error)["departments.0.delivery"]).toBe(
        "Choose how this department is provided."
      );
    }
  });

  it("rejects prices that are not amounts in naira", () => {
    const service = createSampleDraft().services[0];
    for (const price of ["₦15,000", "abc", "10.555"]) {
      expect(
        servicesStepSchema.safeParse({ services: [{ ...service, price }] })
          .success
      ).toBe(false);
    }
  });

  it("keeps registration prefixes to letters", () => {
    const values = createSampleDraft().registrationNumber;
    const result = registrationNumberStepSchema.safeParse({
      ...values,
      organizationPrefix: "S1",
    });
    expect(result.success).toBe(false);
  });
});

describe("organisation setup helpers", () => {
  it("builds the example registration number from the chosen format", () => {
    expect(
      describeRegistrationNumber({
        organizationPrefix: "sh",
        branchPrefix: "lg",
        numberLength: "8",
        separator: "/",
        nextNumber: "123",
      })
    ).toBe("SH/LG/00000123");
    expect(
      describeRegistrationNumber({
        organizationPrefix: "SH",
        branchPrefix: "",
        numberLength: "",
        separator: "-",
        nextNumber: "",
      })
    ).toBe("SH-000001");
  });

  it("gives each field path its control identifier", () => {
    expect(fieldIdentifier("branches.0.name")).toBe("setup-branches-0-name");
  });
});
