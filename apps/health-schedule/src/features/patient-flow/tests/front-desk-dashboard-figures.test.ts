import { describe, expect, it } from "vitest";
import type { DayBoard } from "~/features/patient-flow/schemas/patient-flow-response-schemas";
import {
  collectDayAppointments,
  countInTriage,
  countPeople,
  selectAwaitedAppointments,
  selectOwingAccounts,
  sumOutstandingKobo,
} from "~/features/patient-flow/utilities/front-desk-dashboard-figures";

function queue(
  kind: "TRIAGE" | "CONSULTATION" | "DEPARTMENT",
  counts: { waiting?: number; called?: number; inService?: number } = {}
) {
  return {
    kind,
    waiting: counts.waiting ?? 0,
    called: counts.called ?? 0,
    inService: counts.inService ?? 0,
  };
}

function appointment(id: string, startsAt: string, status: string) {
  return {
    id,
    status,
    resourceName: "Dr Adebayo",
    appointmentTypeName: "Follow-up visit",
    patient: null,
    startsAt,
  };
}

describe("countInTriage", () => {
  it("counts the patients a nurse has called or started on", () => {
    expect(
      countInTriage([
        queue("TRIAGE", { waiting: 4, called: 1, inService: 2 }),
        queue("CONSULTATION", { called: 9, inService: 9 }),
      ])
    ).toBe(3);
  });

  it("is nought when no queues have loaded", () => {
    expect(countInTriage(undefined)).toBe(0);
  });
});

describe("selectOwingAccounts and sumOutstandingKobo", () => {
  const accounts = [
    { totals: { balanceKobo: 250_000 } },
    { totals: { balanceKobo: 0 } },
    { totals: { balanceKobo: 750_000 } },
  ];

  it("leaves out accounts that are settled", () => {
    expect(selectOwingAccounts(accounts)).toHaveLength(2);
  });

  it("adds up only what is still owed", () => {
    expect(sumOutstandingKobo(accounts)).toBe(1_000_000);
  });

  it("is nought when nothing has loaded", () => {
    expect(sumOutstandingKobo(undefined)).toBe(0);
  });
});

describe("collectDayAppointments", () => {
  it("gathers every calendar's appointments, earliest first", () => {
    const dayBoard = {
      summary: { booked: 3, arrived: 0, completed: 0, noShow: 0 },
      calendars: [
        {
          resourceId: "one",
          name: "Dr Adebayo",
          kind: "PRACTITIONER",
          appointments: [appointment("late", "2027-01-02T11:00:00Z", "BOOKED")],
        },
        {
          resourceId: "two",
          name: "Dr Okafor",
          kind: "PRACTITIONER",
          appointments: [
            appointment("early", "2027-01-02T09:00:00Z", "BOOKED"),
          ],
        },
      ],
    } as unknown as DayBoard;

    expect(collectDayAppointments(dayBoard).map((one) => one.id)).toEqual([
      "early",
      "late",
    ]);
  });

  it("is empty before the day board loads", () => {
    expect(collectDayAppointments(undefined)).toEqual([]);
  });
});

describe("selectAwaitedAppointments", () => {
  it("keeps only the people who have not arrived yet", () => {
    const appointments = [
      appointment("booked", "2027-01-02T09:00:00Z", "BOOKED"),
      appointment("held", "2027-01-02T09:30:00Z", "HELD"),
      appointment("arrived", "2027-01-02T10:00:00Z", "ARRIVED"),
      appointment("cancelled", "2027-01-02T10:30:00Z", "CANCELLED"),
      appointment("noShow", "2027-01-02T11:00:00Z", "NO_SHOW"),
    ];

    expect(
      selectAwaitedAppointments(appointments).map((one) => one.id)
    ).toEqual(["booked", "held"]);
  });
});

describe("countPeople", () => {
  it("says patient for one and patients for more", () => {
    expect(countPeople(1)).toBe("1 patient");
    expect(countPeople(4)).toBe("4 patients");
  });
});
