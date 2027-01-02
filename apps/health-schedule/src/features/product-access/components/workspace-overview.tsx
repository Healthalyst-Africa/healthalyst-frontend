"use client";

import Link from "next/link";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { SetupChecklist } from "@okrenahealth/ui/components/setup-checklist";
import {
  WorkCardGrid,
  type WorkCard,
} from "@okrenahealth/ui/components/work-card-grid";
import { EntranceIllustration } from "@okrenahealth/ui/illustrations/entrance-illustration";
import { HeartPulseIllustration } from "@okrenahealth/ui/illustrations/heart-pulse-illustration";
import { PersonSearchIllustration } from "@okrenahealth/ui/illustrations/person-search-illustration";
import { RestrictedRecordIllustration } from "@okrenahealth/ui/illustrations/restricted-record-illustration";
import { StethoscopeIllustration } from "@okrenahealth/ui/illustrations/stethoscope-illustration";
import { TestTubesIllustration } from "@okrenahealth/ui/illustrations/test-tubes-illustration";
import { WaitingLineIllustration } from "@okrenahealth/ui/illustrations/waiting-line-illustration";
import { RegisterPatientIcon } from "@okrenahealth/icons";
import { ActionLink as OrganizationSetupLink } from "@okrenahealth/ui/components/action-link";
import { ActionLink } from "@okrenahealth/ui/components/action-link";
import { HEALTH_SCHEDULE_ROUTES } from "~/config/routes";
import { BranchSelectionNotice } from "~/features/branch-selection/components/branch-selection-notice";
import { getOrganizationAppLinks } from "~/features/organization-access/services/organization-app-links";
import { useOrganizationSetupProgressQuery } from "~/features/product-access/hooks/use-organization-setup-progress";
import { TourOffer } from "~/features/guided-tours/components/tour-offer";
import { FrontDeskDashboard } from "~/features/patient-flow/components/front-desk-dashboard";
import { ORDER_PERMISSIONS } from "~/features/orders/config/orders";
import { useResultsInbox } from "~/features/orders/hooks/use-orders";
import { PATIENT_FLOW_PERMISSIONS } from "~/features/patient-flow/config/patient-flow";
import {
  useDayBoard,
  useQueueSummaries,
  useVisitBoard,
} from "~/features/patient-flow/hooks/use-patient-flow";
import {
  buildSetupSteps,
  countPatients,
  countWaiting,
} from "~/features/product-access/utilities/todays-work";
import { SCHEDULE_PERMISSIONS } from "~/features/schedule-setup/config/schedule-setup";
import {
  useAppointmentTypes,
  useScheduleCalendars,
} from "~/features/schedule-setup/hooks/use-schedule-setup";
import { SENSITIVE_RECORD_PERMISSIONS } from "~/features/sensitive-records/config/sensitive-records";
import { useEmergencyAccessGrants } from "~/features/sensitive-records/hooks/use-sensitive-records";
import { useWorkspace } from "~/shared/workspace/workspace-context";

/** Doctors see patients in the consultation workspace. */
const CONSULTATION_PERMISSION = "note:write";
const TRIAGE_PERMISSION = "triage:record";

/**
 * The first page: what needs doing today, one card per job the person's
 * role allows, and, for people who manage the schedule, what is left to set
 * up before patients can be booked.
 */
export function WorkspaceOverview() {
  const { platformSession, permissions, branchSelection } = useWorkspace();
  const organizationIdentifier =
    platformSession.activeContext.organizationId ?? "";
  const organizationSetupQuery = useOrganizationSetupProgressQuery({
    organizationId: organizationIdentifier,
  });
  const organizationAppLinks = getOrganizationAppLinks();
  // The hub owns the organisation's setup, so the dashboard only says that
  // it is unfinished and points at it. A failed check says nothing rather
  // than nagging about something it could not read.
  const needsOrganizationSetup =
    !organizationSetupQuery.isPending &&
    !organizationSetupQuery.isError &&
    !organizationSetupQuery.data?.completedAt;
  const can = (permission: string) => permissions.includes(permission);
  const branch =
    branchSelection.status === "selected" ? branchSelection.branch : null;
  const branchIdentifier = branch?.id ?? "";

  const canCheckIn = can(PATIENT_FLOW_PERMISSIONS.checkIn);
  const canReadQueues = can(PATIENT_FLOW_PERMISSIONS.readQueues);
  const canManageSchedule = can(SCHEDULE_PERMISSIONS.manage);
  const canReviewAccess = can(SENSITIVE_RECORD_PERMISSIONS.reviewAccess);

  const dayBoardQuery = useDayBoard(
    branchIdentifier,
    branch !== null &&
      canCheckIn &&
      can(PATIENT_FLOW_PERMISSIONS.readAppointments)
  );
  const visitBoardQuery = useVisitBoard(
    branchIdentifier,
    branch !== null && canCheckIn && canReadQueues
  );
  const queueSummariesQuery = useQueueSummaries(
    branchIdentifier,
    branch !== null && canReadQueues
  );
  const accessGrantsQuery = useEmergencyAccessGrants(true, canReviewAccess);
  const canOrder = can(ORDER_PERMISSIONS.create);
  const resultsInboxQuery = useResultsInbox(canOrder);
  const calendarsQuery = useScheduleCalendars();
  const appointmentTypesQuery = useAppointmentTypes();

  const queues = queueSummariesQuery.data;
  const triageWaiting = countWaiting(queues, "TRIAGE");
  const doctorWaiting = countWaiting(queues, "CONSULTATION");
  const departmentWaiting = countWaiting(queues, "DEPARTMENT");
  const queuesLoading = queueSummariesQuery.isPending;

  const workCards: WorkCard[] = [];
  if (canCheckIn) {
    const stillToArrive = dayBoardQuery.data?.summary.booked ?? 0;
    const inBuilding = visitBoardQuery.data?.summary.open ?? 0;
    workCards.push({
      title: "Check patients in",
      status: `${stillToArrive === 0 ? "No bookings left today" : `${countPatients(stillToArrive)} booked, not here yet`} · ${inBuilding === 0 ? "nobody in the building" : `${inBuilding} in the building`}`,
      href: HEALTH_SCHEDULE_ROUTES.frontDesk,
      illustration: <EntranceIllustration />,
      isLoading: dayBoardQuery.isPending || visitBoardQuery.isPending,
    });
  }
  if (can(TRIAGE_PERMISSION)) {
    workCards.push({
      title: "Take vital signs",
      status:
        triageWaiting === 0
          ? "Nobody waiting"
          : `${countPatients(triageWaiting)} waiting`,
      href: HEALTH_SCHEDULE_ROUTES.triage,
      illustration: <HeartPulseIllustration />,
      needsAttention: triageWaiting > 0,
      isLoading: queuesLoading,
    });
  }
  if (can(CONSULTATION_PERMISSION) && canReadQueues) {
    workCards.push({
      title: "See patients",
      status:
        doctorWaiting === 0
          ? "Nobody waiting for a doctor"
          : `${countPatients(doctorWaiting)} waiting for a doctor`,
      href: HEALTH_SCHEDULE_ROUTES.consultation,
      illustration: <StethoscopeIllustration />,
      needsAttention: doctorWaiting > 0,
      isLoading: queuesLoading,
    });
  }
  if (canOrder) {
    const results = resultsInboxQuery.data ?? [];
    const criticalResults = results.filter((item) => item.critical).length;
    workCards.push({
      title: "Review results",
      status:
        results.length === 0
          ? "No results waiting"
          : criticalResults > 0
            ? `${results.length} waiting, ${criticalResults} critical`
            : `${results.length} waiting`,
      href: HEALTH_SCHEDULE_ROUTES.results,
      illustration: <TestTubesIllustration />,
      needsAttention: results.length > 0,
      isLoading: resultsInboxQuery.isPending,
    });
  }
  if (canReadQueues) {
    workCards.push({
      title: "Serve a department",
      status:
        departmentWaiting === 0
          ? "Nobody waiting in a department"
          : `${countPatients(departmentWaiting)} waiting in departments`,
      href: HEALTH_SCHEDULE_ROUTES.queues,
      illustration: <WaitingLineIllustration />,
      needsAttention: departmentWaiting > 0,
      isLoading: queuesLoading,
    });
  }
  if (can(PATIENT_FLOW_PERMISSIONS.readPatients)) {
    workCards.push({
      title: "Find a patient",
      status: "Search records by name, phone or number",
      href: HEALTH_SCHEDULE_ROUTES.patients,
      illustration: <PersonSearchIllustration />,
    });
  }
  if (canReviewAccess) {
    const unreviewed = accessGrantsQuery.data?.length ?? 0;
    workCards.push({
      title: "Check emergency openings",
      status:
        unreviewed === 0
          ? "Nothing to check"
          : `${unreviewed} restricted ${unreviewed === 1 ? "record" : "records"} opened in an emergency`,
      href: HEALTH_SCHEDULE_ROUTES.accessReviews,
      illustration: <RestrictedRecordIllustration />,
      needsAttention: unreviewed > 0,
      isLoading: accessGrantsQuery.isPending,
    });
  }

  const setupSteps = buildSetupSteps({
    calendars: calendarsQuery.data ?? [],
    appointmentTypes: appointmentTypesQuery.data ?? [],
  });
  const setupLoading =
    calendarsQuery.isPending || appointmentTypesQuery.isPending;
  const isSetupComplete = setupSteps.every((step) => step.isComplete);
  const showsSetup =
    canManageSchedule &&
    !calendarsQuery.isError &&
    !appointmentTypesQuery.isError &&
    (setupLoading || !isSetupComplete);

  // One dashboard for everybody; what fills it is the person's role. The
  // front desk is built to its design, and the rest of the roles keep the
  // cards for the jobs their permissions allow until theirs are drawn.
  const isFrontDesk = canCheckIn;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-title font-bold tracking-tight">
            Hi, {platformSession.user.firstName}
          </h1>
          <p className="mt-2 text-lede text-muted-foreground">
            {!branch
              ? "Choose the branch you work at to see today's patients."
              : isFrontDesk
                ? "Manage today\u2019s appointments, patient arrivals and check-ins."
                : `Here is today at ${branch.name}.`}
          </p>
        </div>
        {branch &&
          isFrontDesk &&
          can(PATIENT_FLOW_PERMISSIONS.registerPatients) && (
            <ActionLink
              href={HEALTH_SCHEDULE_ROUTES.frontDesk}
              linkComponent={Link}
              leadingIcon={<RegisterPatientIcon aria-hidden="true" />}
            >
              Register a new patient
            </ActionLink>
          )}
      </div>
      {needsOrganizationSetup && organizationAppLinks && (
        <NoticeBanner
          tone="warning"
          title="Your organisation's setup is not finished"
          action={
            <OrganizationSetupLink
              href={organizationAppLinks.organizationSetup}
              target="_blank"
              rel="noreferrer"
              variant="outline"
            >
              Continue setup
            </OrganizationSetupLink>
          }
        >
          <p>
            Branches, departments, services and staff are set up in the
            organisation hub. Until that is done, there is little here for your
            team to work with.
          </p>
        </NoticeBanner>
      )}
      <TourOffer />
      {branchSelection.status !== "selected" && (
        <BranchSelectionNotice branchSelection={branchSelection} />
      )}
      {showsSetup && (
        <SetupChecklist
          heading="Before you see patients"
          steps={setupSteps}
          isLoading={setupLoading}
          linkComponent={Link}
        />
      )}
      {isFrontDesk ? (
        <FrontDeskDashboard />
      ) : (
        branch &&
        workCards.length > 0 && (
          <section
            aria-labelledby="todays-work-heading"
            className="flex flex-col gap-3"
          >
            <h2
              id="todays-work-heading"
              className="text-lg font-bold leading-snug"
            >
              Your work today
            </h2>
            <WorkCardGrid cards={workCards} linkComponent={Link} />
          </section>
        )
      )}
    </>
  );
}
