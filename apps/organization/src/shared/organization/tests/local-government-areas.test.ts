import { describe, expect, it } from "vitest";
import { createOrganizationOnboardingFormDefinition } from "~/features/organization-application/config/organization-onboarding-form";
import { createLocalGovernmentAreaField } from "~/shared/organization/utilities/local-government-area-field";
import { LOCAL_GOVERNMENT_AREA_CONFIGURATION } from "~/shared/organization/config/local-government-areas";
import { localGovernmentAreasResponseSchema } from "~/shared/organization/schemas/local-government-areas-schema";

describe("local government areas", () => {
  it("asks the API for one state's areas", () => {
    expect(LOCAL_GOVERNMENT_AREA_CONFIGURATION.endpoint("LA")).toBe(
      "/v1/reference/states/LA/lgas"
    );
  });

  it("reads the API's list of a state's areas", () => {
    expect(
      localGovernmentAreasResponseSchema.parse({
        state: { code: "LA", name: "Lagos" },
        data: ["Agege", "Ikeja"],
      }).data
    ).toEqual(["Agege", "Ikeja"]);
  });

  it("puts the state's areas into the onboarding form's dropdown", () => {
    const definition = createOrganizationOnboardingFormDefinition(
      [],
      [],
      createLocalGovernmentAreaField({
        name: "lga",
        choice: {
          options: [{ value: "Ikeja", label: "Ikeja" }],
          placeholder: "Select the local government area",
          unavailable: false,
          loadError: undefined,
          isRetrying: false,
          retry: () => undefined,
        },
      })
    );
    const field = definition.sections
      .flatMap((section) => section.fields)
      .find((candidate) => candidate.name === "lga");
    expect(field).toMatchObject({
      kind: "select",
      disabled: false,
      options: [{ value: "Ikeja", label: "Ikeja" }],
    });
  });
});
