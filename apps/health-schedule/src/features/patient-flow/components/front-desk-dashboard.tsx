"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AppointmentsIcon,
  ArrivedIcon,
  AwaitingPaymentIcon,
  ContinueIcon,
  NotTriagedIcon,
  UpcomingIcon,
} from "@okrenahealth/icons";
import { ActionLink } from "@okrenahealth/ui/components/action-link";
import { AppointmentCardList } from "@okrenahealth/ui/components/appointment-card-list";
import type { AppointmentCardItem } from "@okrenahealth/ui/components/appointment-card-list";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { DataTable } from "@okrenahealth/ui/components/data-table";
import { EmptyState } from "@okrenahealth/ui/components/empty-state";
import { FilterBar } from "@okrenahealth/ui/components/filter-bar";
import { MetricSummary } from "@okrenahealth/ui/components/metric-summary";
import { StateNotice } from "@okrenahealth/ui/components/notice-banner";
import type { DataTableColumn } from "@okrenahealth/ui/types/data-table";
import { WaitingLineIllustration } from "@okrenahealth/ui/illustrations/waiting-line-illustration";
import { EntranceIllustration } from "@okrenahealth/ui/illustrations/entrance-illustration";
import { HEALTH_SCHEDULE_ROUTES } from "~/config/routes";
import { BILLING_PERMISSIONS } from "~/features/billing/config/billing";
import { useOwingAccounts } from "~/features/billing/hooks/use-billing";
import { APPOINTMENT_STATUS_PRESENTATION } from "~/features/appointments/config/appointments";
import {
  NOT_IN_A_QUEUE_TAG,
  PATIENT_FLOW_PERMISSIONS,
  VISIT_STAGE_PRESENTATION,
} from "~/features/patient-flow/config/patient-flow";
import {
  useDayBoard,
  useQueueSummaries,
  useVisitBoard,
} from "~/features/patient-flow/hooks/use-patient-flow";
import type {
  DayBoardAppointment,
  OpenVisit,
} from "~/features/patient-flow/schemas/patient-flow-response-schemas";
import { describePatientName } from "~/features/patient-flow/utilities/front-desk";
import {
  collectDayAppointments,
  countInTriage,
  countPeople,
  selectAwaitedAppointments,
  selectOwingAccounts,
  sumOutstandingKobo,
} from "~/features/patient-flow/utilities/front-desk-dashboard-figures";
import { formatNaira } from "~/shared/money/naira-amount";
import { describeBranchClockTime } from "~/shared/time/branch-time";
import { useWorkspace } from "~/shared/workspace/workspace-context";

/** The column of appointments shows this many before "View all". */
const LISTED_APPOINTMENTS = 4;

/** Rows to a page of the queue, as the design's footer states it. */
const QUEUE_PAGE_SIZE = 10;

/**
 * What the front desk needs on opening the workspace: how the day stands,
 * who is in the building and who is still expected.
 */
export function FrontDeskDashboard() {
  const { permissions, branchSelection } = useWorkspace();
  const can = (permission: string) => permissions.includes(permission);
  const branch =
    branchSelection.status === "selected" ? branchSelection.branch : null;
  const branchIdentifier = branch?.id ?? "";

  const canReadQueues = can(PATIENT_FLOW_PERMISSIONS.readQueues);
  const canReadAppointments = can(PATIENT_FLOW_PERMISSIONS.readAppointments);
  const canReadBilling = can(BILLING_PERMISSIONS.read);

  const visitBoardQuery = useVisitBoard(
    branchIdentifier,
    branch !== null && canReadQueues
  );
  const dayBoardQuery = useDayBoard(
    branchIdentifier,
    branch !== null && canReadAppointments
  );
  const queueSummariesQuery = useQueueSummaries(
    branchIdentifier,
    branch !== null && canReadQueues
  );
  const owingAccountsQuery = useOwingAccounts(canReadBilling);

  const visits = visitBoardQuery.data?.data ?? [];
  const [queueSearch, setQueueSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [queuePage, setQueuePage] = useState(1);

  const departmentOptions = useMemo(() => {
    const names = new Set<string>();
    for (const visit of visits) {
      if (visit.current?.departmentName)
        names.add(visit.current.departmentName);
    }
    return [...names]
      .sort((first, second) => first.localeCompare(second))
      .map((name) => ({ value: name, label: name }));
  }, [visits]);

  const matchingVisits = useMemo(() => {
    const wanted = queueSearch.trim().toLowerCase();
    return visits.filter((visit) => {
      const inDepartment =
        !departmentFilter || visit.current?.departmentName === departmentFilter;
      if (!inDepartment) return false;
      if (!wanted) return true;
      const name = describePatientName(visit.patient).toLowerCase();
      return (
        name.includes(wanted) ||
        visit.patient.patientNumber.toLowerCase().includes(wanted) ||
        visit.token.toLowerCase().includes(wanted)
      );
    });
  }, [visits, queueSearch, departmentFilter]);

  const queuePageCount = Math.max(
    1,
    Math.ceil(matchingVisits.length / QUEUE_PAGE_SIZE)
  );
  // A narrowed list can be shorter than the page the reader was on.
  const shownQueuePage = Math.min(queuePage, queuePageCount);
  const pagedVisits = matchingVisits.slice(
    (shownQueuePage - 1) * QUEUE_PAGE_SIZE,
    shownQueuePage * QUEUE_PAGE_SIZE
  );
  const queues = queueSummariesQuery.data;
  const triageWaiting = (queues ?? [])
    .filter((queue) => queue.kind === "TRIAGE")
    .reduce((total, queue) => total + queue.waiting, 0);
  const inTriage = countInTriage(queues);
  const owingAccounts = selectOwingAccounts(owingAccountsQuery.data);
  const outstandingKobo = sumOutstandingKobo(owingAccountsQuery.data);
  const appointments = collectDayAppointments(dayBoardQuery.data);
  const awaited = selectAwaitedAppointments(appointments);
  const arrived = dayBoardQuery.data?.summary.arrived ?? 0;
  const booked = dayBoardQuery.data?.summary.booked ?? 0;

  const metrics = [
    ...(canReadQueues
      ? [
          {
            label: "Patient arrivals",
            value: visitBoardQuery.data?.summary.open ?? 0,
            icon: <ArrivedIcon />,
            tone: "positive" as const,
            detail: canReadAppointments
              ? `${arrived} checked in from today's bookings`
              : "In the building now",
          },
        ]
      : []),
    ...(canReadAppointments
      ? [
          {
            label: "Appointments today",
            value: booked,
            icon: <AppointmentsIcon />,
            tone: "information" as const,
            detail: `${awaited.length} still to arrive`,
          },
        ]
      : []),
    ...(canReadBilling
      ? [
          {
            label: "Awaiting payment",
            value: owingAccounts.length,
            icon: <AwaitingPaymentIcon />,
            tone: "warning" as const,
            detail: `${formatNaira(outstandingKobo)} outstanding`,
          },
        ]
      : []),
    ...(canReadQueues
      ? [
          {
            label: "Awaiting triage",
            value: triageWaiting,
            icon: <NotTriagedIcon />,
            tone: "highlight" as const,
            detail: `${inTriage} currently in triage`,
          },
        ]
      : []),
  ];

  const queueColumns: readonly DataTableColumn<OpenVisit>[] = [
    {
      key: "patient",
      label: "Patient",
      size: "wide",
      getCell: (visit) => ({
        kind: "text",
        primary: describePatientName(visit.patient),
        secondary: visit.patient.patientNumber,
      }),
    },
    {
      key: "arrival",
      label: "Arrival / Queue",
      size: "compact",
      getCell: (visit) => ({
        kind: "text",
        primary: describeBranchClockTime(visit.checkedInAt),
        secondary: visit.token,
      }),
    },
    {
      key: "department",
      label: "Department",
      size: "regular",
      getCell: (visit) => ({
        kind: "text",
        primary: visit.current?.departmentName ?? "Not assigned",
        secondary: visit.kind === "APPOINTMENT" ? "Booked" : "Walk-in",
      }),
    },
    {
      key: "stage",
      label: "Visit status",
      size: "compact",
      getCell: (visit) => {
        const stage = visit.current
          ? VISIT_STAGE_PRESENTATION[
              `${visit.current.kind}:${visit.current.status}` as keyof typeof VISIT_STAGE_PRESENTATION
            ]
          : undefined;
        return { kind: "status", ...(stage ?? NOT_IN_A_QUEUE_TAG) };
      },
    },
  ];

  function describeAppointment(
    appointment: DayBoardAppointment
  ): AppointmentCardItem {
    const status =
      APPOINTMENT_STATUS_PRESENTATION[
        appointment.status as keyof typeof APPOINTMENT_STATUS_PRESENTATION
      ] ?? APPOINTMENT_STATUS_PRESENTATION.BOOKED;
    return {
      id: appointment.id,
      time: describeBranchClockTime(appointment.startsAt),
      status,
      name: appointment.patient
        ? describePatientName(appointment.patient)
        : "Patient not yet registered",
      reference: appointment.patient?.patientNumber ?? "No patient number yet",
      details: [
        { label: "Doctor / clinician", value: appointment.resourceName },
        { label: "Appointment", value: appointment.appointmentTypeName },
      ],
      action: can(PATIENT_FLOW_PERMISSIONS.checkIn)
        ? {
            label: "Check the patient in",
            href: HEALTH_SCHEDULE_ROUTES.frontDesk,
          }
        : undefined,
      needsAttention: appointment.patient === null,
    };
  }

  if (branch === null) return null;

  return (
    <div className="flex flex-col gap-6">
      {metrics.length > 0 && (
        <MetricSummary
          items={metrics}
          isLoading={
            visitBoardQuery.isPending ||
            (canReadAppointments && dayBoardQuery.isPending) ||
            (canReadQueues && queueSummariesQuery.isPending)
          }
        />
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {canReadQueues && (
          <ContentPanel
            heading="Today&rsquo;s patient queue"
            headingLevel={2}
            description="Current visits and their progress."
            headingAccessory={
              <ActionLink
                href={HEALTH_SCHEDULE_ROUTES.queues}
                linkComponent={Link}
                variant="ghost"
                size="small"
                trailingIcon={<ContinueIcon aria-hidden="true" />}
              >
                View all
              </ActionLink>
            }
          >
            <FilterBar
              accessibleLabel="Narrow the patient queue"
              identifier="patient-queue"
              search={{
                label: "Search the queue",
                placeholder: "Search name, patient number or queue number",
                value: queueSearch,
                onValueChange: (value) => {
                  setQueueSearch(value);
                  setQueuePage(1);
                },
              }}
              filters={[
                {
                  key: "department",
                  label: "Department",
                  options: departmentOptions,
                  allOptionsLabel: "All departments",
                  value: departmentFilter,
                  onValueChange: (value) => {
                    setDepartmentFilter(value);
                    setQueuePage(1);
                  },
                },
              ]}
            />
            <DataTable
              accessibleLabel="Patients in the building"
              columns={queueColumns}
              getRowIdentifier={(visit) => visit.visitId}
              state={
                visitBoardQuery.isPending
                  ? { status: "loading", label: "Loading today's queue" }
                  : visitBoardQuery.isError
                    ? {
                        status: "error",
                        title: "We could not load today's queue",
                        description:
                          "The queue could not be read just now. Try again.",
                        retryLabel: "Try again",
                        onRetry: () => void visitBoardQuery.refetch(),
                      }
                    : { status: "ready", rows: pagedVisits }
              }
              maximumVisibleRows={QUEUE_PAGE_SIZE}
              pagination={{
                pageSize: QUEUE_PAGE_SIZE,
                page: shownQueuePage,
                pageCount: queuePageCount,
                onPageChange: setQueuePage,
              }}
              emptyState={
                visits.length > 0
                  ? {
                      illustration: <WaitingLineIllustration />,
                      title: "No patient matches those filters",
                      description:
                        "Try a different name or number, or show every department.",
                    }
                  : {
                      illustration: <EntranceIllustration />,
                      title: "Nobody is in the building yet",
                      description:
                        "Patients appear here as soon as the front desk checks them in.",
                    }
              }
            />
          </ContentPanel>
        )}

        {canReadAppointments && (
          <ContentPanel
            heading="Upcoming appointments"
            headingLevel={2}
            description="Today&rsquo;s schedule."
            headingAccessory={
              awaited.length > 0 ? (
                <span className="rounded-field bg-muted px-2 py-0.5 text-support font-semibold tabular-nums">
                  {awaited.length}
                  <span className="sr-only"> still to arrive</span>
                </span>
              ) : undefined
            }
          >
            {dayBoardQuery.isError ? (
              <StateNotice
                tone="error"
                title="We could not load today's appointments"
              >
                <p>Try again in a moment.</p>
              </StateNotice>
            ) : (
              <>
                <AppointmentCardList
                  accessibleLabel="Appointments booked for today"
                  isLoading={dayBoardQuery.isPending}
                  items={awaited
                    .slice(0, LISTED_APPOINTMENTS)
                    .map(describeAppointment)}
                  clockIcon={UpcomingIcon}
                  actionIcon={ContinueIcon}
                  linkComponent={Link}
                />
                {!dayBoardQuery.isPending && awaited.length === 0 && (
                  <EmptyState
                    surface="plain"
                    illustration={<EntranceIllustration />}
                    title="Everyone booked for today has arrived"
                    description="Appointments still to come appear here."
                  />
                )}
                {awaited.length > LISTED_APPOINTMENTS && (
                  <ActionLink
                    href={HEALTH_SCHEDULE_ROUTES.appointments}
                    linkComponent={Link}
                    variant="ghost"
                    className="w-full"
                    trailingIcon={<ContinueIcon aria-hidden="true" />}
                  >
                    View all {countPeople(awaited.length)}
                  </ActionLink>
                )}
              </>
            )}
          </ContentPanel>
        )}
      </div>
    </div>
  );
}
