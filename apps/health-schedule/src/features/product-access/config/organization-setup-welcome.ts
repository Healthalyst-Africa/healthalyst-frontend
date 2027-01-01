import {
  DocumentIcon,
  InsuranceIcon,
  OrganizationIcon,
  ServiceListIcon,
  TeamIcon,
  WardsIcon,
} from "@okrenahealth/icons";

/** The product the wizard sets up, as the welcome page introduces it. */
export const SETUP_WELCOME_PRODUCT = {
  name: "HealthSchedule",
  attribution: "by Okrena Health",
  heading: "Set up your facility with confidence.",
  description:
    "Configure your hospital workflows, departments, pricing, and care teams in one guided workspace—ready for daily patient care.",
} as const;

/** What the owner gets out of the wizard, beside the product panel. */
export const SETUP_WELCOME_ASSURANCES = [
  "Review pre-filled organization details from your invitation",
  "Tailor branches, wards, services, and staff roles to your facility",
  "Pause anytime and resume right where you left off",
] as const;

/** How long the wizard takes, shown before the owner commits to it. */
export const SETUP_WELCOME_DURATION = {
  title: "Allow 45 minutes for setup",
  description:
    "With the necessary information at hand, you may complete your setup in about 30 minutes.",
} as const;

/**
 * What the owner should gather first. Each entry matches a step of the
 * wizard, so the list is a preview of what it will ask for.
 */
export const SETUP_WELCOME_PREPARATION = [
  {
    title: "Organization and branch information",
    description: "Registration details, facility licences and addresses",
    icon: OrganizationIcon,
  },
  {
    title: "Departments, wards and facilities",
    description:
      "Departments, units, wards, rooms and bed capacities, where applicable.",
    icon: WardsIcon,
  },
  {
    title: "Services and price list",
    description: "Available healthcare services and their respective charges.",
    icon: ServiceListIcon,
  },
  {
    title: "Staff information and roles",
    description: "Staff names, email addresses, roles and branch assignments.",
    icon: TeamIcon,
  },
  {
    title: "Patient registration preferences",
    description: "Preferred medical record number (MRN) format.",
    icon: DocumentIcon,
  },
  {
    title: "HMOs and external partners",
    description:
      "Details of insurance providers and partner facilities, where applicable.",
    icon: InsuranceIcon,
  },
] as const;
