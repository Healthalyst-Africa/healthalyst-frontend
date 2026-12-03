"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookAppointmentIcon,
  ExpectedArrivalsIcon,
  LongestWaitIcon,
  OverTargetIcon,
  RegisterPatientIcon,
  UnknownPatientIcon,
  WaitingPatientsIcon,
} from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { ActionMenu } from "@okrenahealth/ui/components/action-menu";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { DataTable } from "@okrenahealth/ui/components/data-table";
import { MetricSummary } from "@okrenahealth/ui/components/metric-summary";
import { StateNotice } from "@okrenahealth/ui/components/notice-banner";
import { SearchField } from "@okrenahealth/ui/components/search-field";
import { EmptyReviewQueueIllustration } from "@okrenahealth/ui/illustrations/empty-review-queue-illustration";
import { EmptySearchIllustration } from "@okrenahealth/ui/illustrations/empty-search-illustration";
import type { DataTableColumn } from "@okrenahealth/ui/types/data-table";
import type { WorkspaceBranch } from "~/features/branch-selection/schemas/branch-schema";
import {
  CheckInDialog,
  type CheckInCandidate,
} from "~/features/patient-flow/components/check-in-dialog";
import { PatientFlowFrame } from "~/features/patient-flow/components/patient-flow-frame";
import { useAppointmentWorkflows } from "~/features/appointments/components/appointment-workflows";
import { BOOKING_PERMISSIONS } from "~/features/appointments/config/appointments";
import { UnknownPatientDialog } from "~/features/patient-flow/components/unknown-patient-dialog";
import { RegisterPatientDialog } from "~/features/patients/components/register-patient-dialog";
import {
  ARRIVAL_TAGS,
  NOT_TRIAGED_TAG,
  PATIENT_FLOW_PERMISSIONS,
  PATIENT_SEARCH_CONFIGURATION,
  TRIAGE_BAND_PRESENTATION,
} from "~/features/patient-flow/config/patient-flow";
import { useDebouncedValue } from "~/shared/hooks/use-debounced-value";
import {
  useDayBoard,
  usePatientSearch,
  useQueueSummaries,
  useVisitBoard,
} from "~/features/patient-flow/hooks/use-patient-flow";
import type {
  OpenVisit,
  PatientMatch,
} from "~/features/patient-flow/schemas/patient-flow-response-schemas";
import {
  describeClockTag,
  describeMinutes,
  describePatientMatch,
  describePatientMatchName,
  describePatientName,
  type ExpectedArrival,
  findExpectedArrival,
  listExpectedArrivals,
  readFlowEmphasis,
  sortByTriage,
  summarizeFrontDesk,
} from "~/features/patient-flow/utilities/front-desk";
import {
  buildQueueTargetOptions,
  readQueueTargetChoices,
} from "~/features/patient-flow/utilities/queue-targets";
import { describeVisitProgress } from "~/features/patient-flow/utilities/visit-progress";
import { describeBranchClockTime } from "~/shared/time/branch-time";
import { useWorkspace } from "~/shared/workspace/workspace-context";
import { HEALTH_SCHEDULE_ROUTES } from "~/config/routes";

/** The receptionist's page: check patients in and see where everyone is. */
export function FrontDeskPage() {
  const { permissions, branchSelection } = useWorkspace();
  const canRegister = permissions.includes(
    PATIENT_FLOW_PERMISSIONS.registerPatients
  );
  const canBook = BOOKING_PERMISSIONS.every((permission) =>
    permissions.includes(permission)
  );
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegisteringUnknown, setIsRegisteringUnknown] = useState(false);
  const appointmentWorkflows = useAppointmentWorkflows(
    branchSelection.status === "selected" ? branchSelection.branch : null
  );

  return (
    <PatientFlowFrame
      title="Front desk"
      description="Check patients in and see where everyone is."
      requiredPermission={PATIENT_FLOW_PERMISSIONS.checkIn}
      missingPermissionName="Check patients in and issue queue tokens"
      action={
        (canRegister || canBook) && (
          <div className="flex flex-wrap gap-2">
            {canBook && (
              <ActionButton
                type="button"
                variant="outline"
                leadingIcon={<BookAppointmentIcon className="size-4" />}
                onClick={() => appointmentWorkflows.startBooking(null)}
              >
                Book an appointment
              </ActionButton>
            )}
            {canRegister && (
              <ActionMenu
                accessibleLabel="Register a patient"
                trigger={{
                  label: "Register a patient",
                  icon: <RegisterPatientIcon className="size-4" />,
                }}
                items={[
                  {
                    label: "New patient",
                    icon: <RegisterPatientIcon />,
                    onSelect: () => setIsRegistering(true),
                  },
                  {
                    label: "Without a name",
                    icon: <UnknownPatientIcon />,
                    onSelect: () => setIsRegisteringUnknown(true),
                  },
                ]}
              />
            )}
          </div>
        )
      }
    >
      {(branch) => (
        <>
          {appointmentWorkflows.dialogs}
          <FrontDeskWorkspace
            branch={branch}
            isRegistering={isRegistering}
            setIsRegistering={setIsRegistering}
            isRegisteringUnknown={isRegisteringUnknown}
            setIsRegisteringUnknown={setIsRegisteringUnknown}
          />
        </>
      )}
    </PatientFlowFrame>
  );
}

function FrontDeskWorkspace({
  branch,
  isRegistering,
  setIsRegistering,
  isRegisteringUnknown,
  setIsRegisteringUnknown,
}: {
  branch: WorkspaceBranch;
  isRegistering: boolean;
  setIsRegistering: (isRegistering: boolean) => void;
  isRegisteringUnknown: boolean;
  setIsRegisteringUnknown: (isRegisteringUnknown: boolean) => void;
}) {
  const { permissions } = useWorkspace();
  const canReadQueues = permissions.includes(
    PATIENT_FLOW_PERMISSIONS.readQueues
  );
  const canReadAppointments = permissions.includes(
    PATIENT_FLOW_PERMISSIONS.readAppointments
  );
  const canSearchPatients = permissions.includes(
    PATIENT_FLOW_PERMISSIONS.readPatients
  );
  const canReadPatients = canSearchPatients;
  const router = useRouter();
  const canRegister = permissions.includes(
    PATIENT_FLOW_PERMISSIONS.registerPatients
  );

  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebouncedValue(
    searchText.trim(),
    PATIENT_SEARCH_CONFIGURATION.delayMilliseconds
  );
  const isSearching =
    canSearchPatients &&
    debouncedSearchText.length >= PATIENT_SEARCH_CONFIGURATION.minimumLength;
  const [checkInCandidate, setCheckInCandidate] =
    useState<CheckInCandidate | null>(null);

  const dayBoardQuery = useDayBoard(branch.id, canReadAppointments);
  const visitBoardQuery = useVisitBoard(branch.id, canReadQueues);
  const queueSummariesQuery = useQueueSummaries(branch.id, canReadQueues);
  const searchQuery = usePatientSearch(debouncedSearchText, isSearching);

  const expectedArrivals = listExpectedArrivals(dayBoardQuery.data);
  const queueTargetOptions = buildQueueTargetOptions(
    readQueueTargetChoices(dayBoardQuery.data, branch.departments)
  );
  const figures = summarizeFrontDesk({
    queues: queueSummariesQuery.data ?? [],
    overVisitTarget: visitBoardQuery.data?.summary.overTarget ?? 0,
    dayBoard: dayBoardQuery.data,
  });

  function checkInExpectedArrival(appointment: ExpectedArrival) {
    setCheckInCandidate({
      arrival: { kind: "appointment", appointmentId: appointment.id },
      patientId: appointment.patient.id,
      patientName: describePatientName(appointment.patient),
      details: `${appointment.patient.patientNumber} · Booked ${describeBranchClockTime(appointment.startsAt)} with ${appointment.resourceName} for ${appointment.appointmentTypeName}`,
    });
  }

  function checkInPatient(patient: PatientMatch) {
    const appointment = findExpectedArrival(expectedArrivals, patient.id);
    if (appointment) {
      checkInExpectedArrival(appointment);
      return;
    }
    setCheckInCandidate({
      arrival: { kind: "walk-in", patientId: patient.id },
      patientId: patient.id,
      patientName: describePatientMatchName(patient),
      details: `${patient.patientNumber} · Walk-in, no appointment today`,
    });
  }

  const expectedArrivalColumns: readonly DataTableColumn<ExpectedArrival>[] = [
    {
      key: "time",
      label: "Time",
      size: "compact",
      getCell: (appointment) => ({
        kind: "text",
        primary: describeBranchClockTime(appointment.startsAt),
      }),
    },
    {
      key: "patient",
      label: "Patient",
      size: "wide",
      getCell: (appointment) => ({
        kind: "text",
        primary: describePatientName(appointment.patient),
        secondary: appointment.patient.patientNumber,
      }),
    },
    {
      key: "appointment",
      label: "Booked with",
      getCell: (appointment) => ({
        kind: "text",
        primary: appointment.resourceName,
        secondary: appointment.appointmentTypeName,
      }),
    },
  ];

  const searchColumns: readonly DataTableColumn<PatientMatch>[] = [
    {
      key: "patient",
      label: "Patient",
      size: "wide",
      getCell: (patient) => ({
        kind: "text",
        primary: describePatientMatchName(patient),
        secondary: describePatientMatch(patient),
      }),
    },
    {
      key: "number",
      label: "Patient number",
      getCell: (patient) => ({
        kind: "text",
        primary: patient.patientNumber,
        secondary: patient.folderNumber
          ? `Folder ${patient.folderNumber}`
          : undefined,
      }),
    },
    {
      key: "today",
      label: "Today",
      getCell: (patient) => {
        const appointment = findExpectedArrival(expectedArrivals, patient.id);
        return appointment
          ? {
              kind: "status",
              ...ARRIVAL_TAGS.booked,
              label: `Booked ${describeBranchClockTime(appointment.startsAt)}`,
            }
          : { kind: "status", ...ARRIVAL_TAGS.walkIn };
      },
    },
  ];

  const visitColumns: readonly DataTableColumn<OpenVisit>[] = [
    {
      key: "token",
      label: "Number",
      size: "compact",
      getCell: (visit) => ({
        kind: "text",
        primary: visit.token,
        secondary: visit.kind === "APPOINTMENT" ? "Booked" : "Walk-in",
      }),
    },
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
      key: "visit",
      label: "Visit so far",
      size: "wide",
      getCell: (visit) => ({
        kind: "progress",
        steps: describeVisitProgress(visit),
      }),
    },
    {
      key: "urgency",
      label: "Urgency",
      size: "compact",
      getCell: (visit) =>
        visit.triageBand
          ? { kind: "status", ...TRIAGE_BAND_PRESENTATION[visit.triageBand] }
          : { kind: "status", ...NOT_TRIAGED_TAG },
    },
    {
      key: "time",
      label: "Time here",
      size: "compact",
      getCell: (visit) => ({
        kind: "status",
        ...describeClockTag(
          describeMinutes(visit.visitMinutes),
          visit.visitState
        ),
      }),
    },
  ];

  const registerAction = canRegister && (
    <ActionButton
      type="button"
      variant="outline"
      leadingIcon={<RegisterPatientIcon className="size-4" />}
      onClick={() => setIsRegistering(true)}
    >
      Register a new patient
    </ActionButton>
  );

  return (
    <div className="flex flex-col gap-8">
      {canReadQueues && (
        <MetricSummary
          isLoading={queueSummariesQuery.isPending || visitBoardQuery.isPending}
          items={[
            {
              label: "Waiting now",
              value: figures.waitingNow,
              icon: <WaitingPatientsIcon />,
            },
            {
              label: "Longest wait",
              value: describeMinutes(figures.longestWaitMinutes),
              icon: <LongestWaitIcon />,
            },
            {
              label: "Here longer than the target",
              value: figures.overVisitTarget,
              icon: <OverTargetIcon />,
            },
            ...(canReadAppointments
              ? [
                  {
                    label: "Booked, not arrived",
                    value: figures.stillToArrive,
                    icon: <ExpectedArrivalsIcon />,
                  },
                ]
              : []),
          ]}
        />
      )}

      <ContentPanel
        data-tour="front-desk-check-in"
        // On phones the search comes before the figures above it.
        className="max-md:-order-1"
        heading="Check a patient in"
        headingLevel={2}
        description={
          canSearchPatients
            ? "Find the patient by name, phone, patient number or folder number, then check them in. Names that sound alike are found too."
            : undefined
        }
      >
        {canSearchPatients ? (
          <SearchField
            aria-label="Search patients"
            placeholder="Name, phone, patient or folder number"
            value={searchText}
            onChange={(changeEvent) => setSearchText(changeEvent.target.value)}
            autoComplete="off"
          />
        ) : (
          <StateNotice
            tone="information"
            title="Your role cannot search patients"
          >
            <p>
              Ask an organisation administrator to add the “Search patients”
              permission to check in walk-ins.
            </p>
          </StateNotice>
        )}
        {isSearching ? (
          <DataTable
            accessibleLabel={`Patients matching ${debouncedSearchText}`}
            columns={searchColumns}
            state={
              searchQuery.isPending
                ? { status: "loading", label: "Searching patients" }
                : searchQuery.isError
                  ? {
                      status: "error",
                      title: "We could not search for patients",
                      description: searchQuery.error.message,
                      retryLabel: "Try again",
                      onRetry: () => void searchQuery.refetch(),
                    }
                  : { status: "ready", rows: searchQuery.data }
            }
            getRowIdentifier={(patient) => patient.id}
            rowAction={{
              label: (patient) =>
                `Check in ${describePatientMatchName(patient)}`,
              visibleLabel: "Check in",
              onSelect: checkInPatient,
            }}
            emptyState={{
              illustration: <EmptySearchIllustration />,
              title: `No patient matches “${debouncedSearchText}”`,
              description: canRegister
                ? "Check the spelling or try a phone number. If they have never been here, register them."
                : "Check the spelling or try a phone number.",
              action: registerAction || undefined,
            }}
          />
        ) : canReadAppointments ? (
          <div data-tour="front-desk-bookings" className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">
              Booked for today, not arrived
            </h3>
            <DataTable
              accessibleLabel="Booked for today, not arrived"
              columns={expectedArrivalColumns}
              state={
                dayBoardQuery.isPending
                  ? { status: "loading", label: "Loading today's appointments" }
                  : dayBoardQuery.isError
                    ? {
                        status: "error",
                        title: "We could not load today's appointments",
                        description: dayBoardQuery.error.message,
                        retryLabel: "Try again",
                        onRetry: () => void dayBoardQuery.refetch(),
                      }
                    : { status: "ready", rows: expectedArrivals }
              }
              getRowIdentifier={(appointment) => appointment.id}
              rowAction={{
                label: (appointment) =>
                  `Check in ${describePatientName(appointment.patient)}`,
                visibleLabel: "Check in",
                onSelect: checkInExpectedArrival,
              }}
              emptyState={{
                illustration: <EmptyReviewQueueIllustration />,
                title: "Everyone booked for today has arrived",
                description: "Search above to check in a walk-in.",
              }}
            />
          </div>
        ) : null}
      </ContentPanel>

      {canReadQueues && (
        <ContentPanel
          data-tour="front-desk-in-building"
          heading="In the building now"
          headingLevel={2}
          description="Everyone checked in and not yet finished, the most urgent first, and where each one is on their visit."
        >
          <DataTable
            accessibleLabel="Patients in the building"
            columns={visitColumns}
            state={
              visitBoardQuery.isPending
                ? {
                    status: "loading",
                    label: "Loading patients in the building",
                  }
                : visitBoardQuery.isError
                  ? {
                      status: "error",
                      title: "We could not load the patients in the building",
                      description: visitBoardQuery.error.message,
                      retryLabel: "Try again",
                      onRetry: () => void visitBoardQuery.refetch(),
                    }
                  : {
                      status: "ready",
                      rows: sortByTriage(visitBoardQuery.data.data),
                    }
            }
            getRowIdentifier={(visit) => visit.visitId}
            rowAction={
              canReadPatients
                ? {
                    label: (visit) =>
                      `Open ${describePatientName(visit.patient)}'s record`,
                    onSelect: (visit) =>
                      router.push(
                        HEALTH_SCHEDULE_ROUTES.patient(visit.patient.id)
                      ),
                  }
                : undefined
            }
            getRowEmphasis={(visit) =>
              readFlowEmphasis({
                triageBand: visit.triageBand,
                waitState:
                  visit.current?.status === "WAITING"
                    ? visit.current.state
                    : null,
              })
            }
            emptyState={{
              illustration: <EmptyReviewQueueIllustration />,
              title: "Nobody is checked in",
              description:
                "Patients appear here as soon as they are checked in.",
            }}
          />
        </ContentPanel>
      )}

      <CheckInDialog
        candidate={checkInCandidate}
        onOpenChange={(open) => {
          if (!open) setCheckInCandidate(null);
        }}
        branchId={branch.id}
        queueTargetOptions={queueTargetOptions}
      />
      {canRegister && (
        <>
          <RegisterPatientDialog
            open={isRegistering}
            onOpenChange={setIsRegistering}
            initialName={searchText}
            submitLabel="Register and check in"
            onRegistered={(patient) => {
              setSearchText("");
              checkInPatient(patient);
            }}
            onChooseExisting={(patient) => {
              setSearchText("");
              checkInPatient(patient);
            }}
          />
          <UnknownPatientDialog
            open={isRegisteringUnknown}
            onOpenChange={setIsRegisteringUnknown}
            onRegistered={checkInPatient}
          />
        </>
      )}
    </div>
  );
}
