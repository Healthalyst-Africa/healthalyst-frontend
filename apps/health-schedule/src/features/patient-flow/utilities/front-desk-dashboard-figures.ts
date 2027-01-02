import type {
  DayBoard,
  DayBoardAppointment,
} from "~/features/patient-flow/schemas/patient-flow-response-schemas";

/** Only what these figures read, so callers can pass any matching record. */
type QueueCount = {
  kind: "TRIAGE" | "CONSULTATION" | "DEPARTMENT";
  waiting: number;
  called: number;
  inService: number;
};

type OwingAccount = { totals: { balanceKobo: number } };

/**
 * Patients a nurse has already called or started on in triage: the people
 * behind "1 currently in triage", as distinct from those still waiting.
 */
export function countInTriage(queues: readonly QueueCount[] | undefined) {
  return (queues ?? [])
    .filter((queue) => queue.kind === "TRIAGE")
    .reduce((total, queue) => total + queue.called + queue.inService, 0);
}

/** Accounts with money still owed on them; a settled account is not one. */
export function selectOwingAccounts<AccountType extends OwingAccount>(
  accounts: readonly AccountType[] | undefined
): readonly AccountType[] {
  return (accounts ?? []).filter((account) => account.totals.balanceKobo > 0);
}

/** What every owing account adds up to, in kobo. */
export function sumOutstandingKobo(
  accounts: readonly OwingAccount[] | undefined
): number {
  return selectOwingAccounts(accounts).reduce(
    (total, account) => total + account.totals.balanceKobo,
    0
  );
}

/** Today's appointments across every calendar, earliest first. */
export function collectDayAppointments(
  dayBoard: DayBoard | undefined
): readonly DayBoardAppointment[] {
  return (dayBoard?.calendars ?? [])
    .flatMap((calendar) => calendar.appointments)
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt));
}

/**
 * The appointments the front desk still has to do something about: the
 * people booked in who have not arrived yet. Someone already checked in,
 * seen, cancelled or marked as a no-show has left this list.
 */
const AWAITED_STATUSES = new Set(["BOOKED", "HELD"]);

export function selectAwaitedAppointments(
  appointments: readonly DayBoardAppointment[]
): readonly DayBoardAppointment[] {
  return appointments.filter((appointment) =>
    AWAITED_STATUSES.has(appointment.status)
  );
}

/** "1 patient" reads better than "1 patients" in a tile's supporting line. */
export function countPeople(count: number): string {
  return `${count} ${count === 1 ? "patient" : "patients"}`;
}
