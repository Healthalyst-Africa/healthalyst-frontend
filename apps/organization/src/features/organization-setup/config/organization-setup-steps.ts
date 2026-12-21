/** The address query parameter that holds the current setup step. */
export const SETUP_STEP_QUERY_PARAMETER = "step";

/** Fills the screens with the sample organisation from the Figma design. */
export const SETUP_SAMPLE_QUERY_PARAMETER = "sample";

/** The nine setup steps from the Figma design, in order. */
export const ORGANIZATION_SETUP_STEPS = [
  {
    identifier: "organisation",
    title: "Create organisation",
    description: "Facility name, organisation type and details",
    heading: "Set up your organisation",
    introduction:
      "We've completed part of your organisation setup for you. Review the information, make any necessary changes and complete the remaining details.",
  },
  {
    identifier: "branches",
    title: "Branches",
    description: "The sites this organisation operates",
    heading: "Set up your branches",
    introduction:
      "Add each facility your organisation runs so you can manage its location and day-to-day operations from one workspace.",
  },
  {
    identifier: "departments",
    title: "Departments and capabilities",
    description:
      "The departments your facility offers and how each service is provided",
    heading: "Departments and capabilities",
    introduction:
      "Choose the departments and services your organisation offers, and say how each one is provided.",
  },
  {
    identifier: "wards",
    title: "Wards",
    description: "Inpatient wards, rooms and beds",
    heading: "Wards",
    introduction: "Set up your inpatient wards, rooms and beds.",
  },
  {
    identifier: "services",
    title: "Services and price list",
    description: "Services you offer and their prices",
    heading: "Services and price list",
    introduction:
      "Add the services your facility offers, give each one a department and set its price.",
  },
  {
    identifier: "roles",
    title: "Roles and permissions",
    description: "What each role can see and do",
    heading: "Roles and permissions",
    introduction:
      "Choose what each role can see and do. Press a mark to change it.",
  },
  {
    identifier: "staff",
    title: "Staff accounts",
    description: "Receptionists, nurses, clinicians, accounts and others",
    heading: "Create your team",
    introduction:
      "Add your staff and give each person a role, so they can reach the right parts of your organisation.",
  },
  {
    identifier: "registration-number",
    title: "Registration number format",
    description: "How patient registration numbers look",
    heading: "Registration number format",
    introduction:
      "Every patient gets one permanent registration number for life. It is created once at registration and never changes, even when the patient returns for a new visit.",
  },
  {
    identifier: "partners",
    title: "HMOs and partners",
    description: "Insurance companies and partner facilities",
    heading: "HMOs and partners",
    introduction:
      "Add the insurance providers and external healthcare partners your organisation works with.",
  },
] as const;

export type OrganizationSetupStepIdentifier =
  (typeof ORGANIZATION_SETUP_STEPS)[number]["identifier"];
