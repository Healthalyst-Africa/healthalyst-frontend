import { describe, expect, it } from "vitest";
import { organisationProfileChanges } from "~/features/organization-setup/utilities/organisation-profile-changes";
import type { OrganisationStepValues } from "~/features/organization-setup/schemas/organization-setup-schemas";

const profile = {
  tradingName: "Midas Touch",
  email: "hello@midas.example",
  phone: "+2348000000000",
  addressLine: "1 Allen Avenue",
  stateCode: "LA",
  lga: "Ikeja",
};

function formMatching(
  overrides: Partial<OrganisationStepValues> = {}
): OrganisationStepValues {
  return {
    legalName: "Midas Touch Hospital Limited",
    tradingName: profile.tradingName,
    facilityType: "HOSPITAL",
    cacNumber: "RC123456",
    facilityLicenceNumber: "LIC-1",
    email: profile.email,
    phone: profile.phone,
    address: profile.addressLine,
    stateCode: profile.stateCode,
    localGovernmentArea: profile.lga,
    ownerFirstName: "Kingsley",
    ownerLastName: "Solomon",
    ownerEmail: "owner@midas.example",
    ownerPhone: "+2348000000001",
    openDays: ["monday"],
    openingTime: "08:00",
    closingTime: "17:00",
    ...overrides,
  } as OrganisationStepValues;
}

describe("organisationProfileChanges", () => {
  it("sends nothing when the person changed nothing", () => {
    expect(organisationProfileChanges(formMatching(), profile)).toEqual({});
  });

  // The platform locks the email address once it has set one and rejects the
  // whole request if an untouched locked field comes back to it, so an
  // unedited field must never be sent.
  it("leaves out a field the person did not touch", () => {
    const changes = organisationProfileChanges(
      formMatching({ tradingName: "Midas Touch Medical" }),
      profile
    );
    expect(changes).toEqual({ tradingName: "Midas Touch Medical" });
    expect(changes).not.toHaveProperty("email");
  });

  it("sends each field the person did edit", () => {
    expect(
      organisationProfileChanges(
        formMatching({
          email: "new@midas.example",
          phone: "+2348000000002",
          address: "2 Allen Avenue",
          stateCode: "OG",
          localGovernmentArea: "Abeokuta North",
        }),
        profile
      )
    ).toEqual({
      email: "new@midas.example",
      phone: "+2348000000002",
      addressLine: "2 Allen Avenue",
      stateCode: "OG",
      lga: "Abeokuta North",
    });
  });

  // The profile holds an absent value as null, the form as an empty string.
  it("treats an empty form field and an absent profile value as the same", () => {
    expect(
      organisationProfileChanges(formMatching({ localGovernmentArea: "" }), {
        ...profile,
        lga: null,
      })
    ).toEqual({});
  });

  it("clears the local government area when the person empties it", () => {
    expect(
      organisationProfileChanges(
        formMatching({ localGovernmentArea: "" }),
        profile
      )
    ).toEqual({ lga: null });
  });
});
