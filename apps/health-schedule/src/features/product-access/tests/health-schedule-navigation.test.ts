import { describe, expect, it } from "vitest";
import type { OrganizationAppLinks } from "~/features/organization-access/services/organization-app-links";
import { buildHealthScheduleNavigation } from "~/features/product-access/utilities/build-health-schedule-navigation";

const HUB_ADDRESS = "https://organisation.example.test";

const HUB_LINKS: OrganizationAppLinks = {
  registration: `${HUB_ADDRESS}/?product=healthschedule`,
  signIn: `${HUB_ADDRESS}/sign-in?product=healthschedule`,
  forgotPassword: `${HUB_ADDRESS}/forgot-password`,
  application: `${HUB_ADDRESS}/onboarding`,
  accountSecurity: `${HUB_ADDRESS}/account/security?product=healthschedule`,
  organizationSettings: `${HUB_ADDRESS}/settings`,
  team: `${HUB_ADDRESS}/team`,
  products: `${HUB_ADDRESS}/products`,
};

function describeSections(
  sections: readonly { label: string; items: readonly { label: string }[] }[]
) {
  return sections.map((section) => ({
    label: section.label,
    items: section.items.map((item) => item.label),
  }));
}

describe("HealthSchedule navigation", () => {
  it("keeps the sidebar for HealthSchedule's own pages", () => {
    const navigation = buildHealthScheduleNavigation({
      permissions: ["staff:read", "role:read"],
      organizationAppLinks: HUB_LINKS,
    });
    expect(describeSections(navigation.sidebar)).toEqual([
      { label: "HealthSchedule", items: ["Overview"] },
    ]);
  });

  it("adds the schedule setup pages for people who can read the schedule", () => {
    const navigation = buildHealthScheduleNavigation({
      permissions: ["schedule:read"],
      organizationAppLinks: HUB_LINKS,
    });
    expect(describeSections(navigation.sidebar)).toEqual([
      { label: "HealthSchedule", items: ["Overview"] },
      {
        label: "Setup",
        items: ["Calendars", "Time off and holidays", "Appointment types"],
      },
    ]);
  });

  it("adds the consultation, access reviews and note templates for the roles that use them", () => {
    const navigation = buildHealthScheduleNavigation({
      permissions: [
        "queue:read",
        "note:write",
        "note:read",
        "patient:read",
        "audit:read",
        "schedule:read",
      ],
      organizationAppLinks: HUB_LINKS,
    });
    const sidebar = describeSections(navigation.sidebar);
    expect(
      sidebar.find((section) => section.label === "Patient visits")?.items
    ).toEqual(["Queues", "Consultation"]);
    expect(
      sidebar.find((section) => section.label === "Patients")?.items
    ).toEqual(["Patients", "Access reviews"]);
    expect(
      sidebar.find((section) => section.label === "Setup")?.items
    ).toContain("Note templates");
  });

  it("puts appointments after the front desk for people who can see bookings", () => {
    const navigation = buildHealthScheduleNavigation({
      permissions: ["queue:check-in", "appointment:read", "queue:read"],
      organizationAppLinks: HUB_LINKS,
    });
    expect(
      describeSections(navigation.sidebar).find(
        (section) => section.label === "Patient visits"
      )?.items
    ).toEqual(["Front desk", "Appointments", "Queues"]);
  });

  it("shows the cashier to cashiers and the prices to price managers", () => {
    const cashier = describeSections(
      buildHealthScheduleNavigation({
        permissions: ["billing:collect", "billing:read"],
        organizationAppLinks: HUB_LINKS,
      }).sidebar
    );
    expect(
      cashier.find((section) => section.label === "Patient visits")?.items
    ).toEqual(["Cashier"]);
    expect(
      cashier.find((section) => section.label === "Setup")
    ).toBeUndefined();

    const manager = describeSections(
      buildHealthScheduleNavigation({
        permissions: ["billing:manage"],
        organizationAppLinks: HUB_LINKS,
      }).sidebar
    );
    expect(manager.find((section) => section.label === "Setup")?.items).toEqual(
      ["Prices"]
    );
  });

  it("keeps the consultation from people who cannot write doctors' notes", () => {
    const navigation = buildHealthScheduleNavigation({
      permissions: ["queue:read", "note:read"],
      organizationAppLinks: HUB_LINKS,
    });
    expect(
      describeSections(navigation.sidebar).flatMap((section) => section.items)
    ).not.toContain("Consultation");
  });

  it("puts the other app and the organisation's pages in the switcher", () => {
    const { switcher } = buildHealthScheduleNavigation({
      permissions: ["staff:read", "role:read"],
      organizationAppLinks: HUB_LINKS,
    });
    expect(describeSections(switcher)).toEqual([
      { label: "Apps", items: ["HealthSchedule", "Organisation"] },
      {
        label: "Manage your organisation",
        items: ["Team"],
      },
    ]);
    expect(switcher[0]?.items[0]?.isCurrent).toBe(true);
    // Every hub page loads as another app, in a new browser window, so an
    // installed HealthSchedule stays where it was.
    expect(
      switcher
        .flatMap((section) => section.items)
        .filter((item) => !item.isCurrent)
        .every(
          (item) =>
            item.opensAnotherApp &&
            item.opensInNewWindow &&
            new URL(item.href).origin === new URL(HUB_ADDRESS).origin
        )
    ).toBe(true);
  });

  it("hides organisation pages a person's roles would only refuse", () => {
    const { switcher } = buildHealthScheduleNavigation({
      permissions: [],
      organizationAppLinks: HUB_LINKS,
    });
    expect(switcher.map((section) => section.label)).toEqual(["Apps"]);
  });

  it("offers nowhere else to go without a hub address", () => {
    expect(
      describeSections(
        buildHealthScheduleNavigation({
          permissions: ["staff:read"],
          organizationAppLinks: null,
        }).switcher
      )
    ).toEqual([{ label: "Apps", items: ["HealthSchedule"] }]);
  });

  it("lets people in several organisations switch between them", () => {
    const chosen: string[] = [];
    const { switcher } = buildHealthScheduleNavigation({
      permissions: [],
      organizationAppLinks: HUB_LINKS,
      organizations: [
        { id: "second", name: "Zenith Clinic" },
        { id: "first", name: "Abuja General" },
      ],
      currentOrganizationId: "second",
      switchOrganization: (organization) => chosen.push(organization.id),
    });
    const organizationSection = switcher.at(-1);
    expect(organizationSection?.label).toBe("Your organisations");
    expect(
      organizationSection?.items.map((item) => [item.label, item.isCurrent])
    ).toEqual([
      ["Abuja General", false],
      ["Zenith Clinic", true],
    ]);
    organizationSection?.items[0]?.onSelect?.();
    expect(chosen).toEqual(["first"]);
  });
});
