"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { ChevronLeftIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { LoadingPlaceholder } from "@okrenahealth/ui/components/loading-placeholder";
import { StateNotice } from "@okrenahealth/ui/components/notice-banner";
import { RecordTabs } from "@okrenahealth/ui/components/record-tabs";
import { HEALTH_SCHEDULE_ROUTES } from "~/config/routes";
import { NotesSection } from "~/features/clinical-record/components/notes-section";
import { ProblemsSection } from "~/features/clinical-record/components/problems-section";
import { TimelineSection } from "~/features/clinical-record/components/timeline-section";
import { OrderTestsPanel } from "~/features/orders/components/order-tests-panel";
import { PatientOrdersSection } from "~/features/orders/components/patient-orders-section";
import { ORDER_PERMISSIONS } from "~/features/orders/config/orders";
import { AllergiesSection } from "~/features/patients/components/allergies-section";
import { ConsentsSection } from "~/features/patients/components/consents-section";
import { CoverageSection } from "~/features/patients/components/coverage-section";
import { DocumentsSection } from "~/features/patients/components/documents-section";
import { DuplicatesPanel } from "~/features/patients/components/duplicates-panel";
import { FamilySection } from "~/features/patients/components/family-section";
import { PatientBanner } from "~/features/patients/components/patient-banner";
import { PatientDetailsSection } from "~/features/patients/components/patient-details-section";
import { TodaysVisit } from "~/features/patients/components/todays-visit";
import { PatientAppointments } from "~/features/appointments/components/patient-appointments";
import { describePatientFullName } from "~/features/patients/utilities/patient-presentation";
import {
  BILLS_SECTION_PERMISSION,
  CLINICAL_SECTIONS_PERMISSION,
  PATIENT_PERMISSIONS,
  PATIENT_RECORD_SECTIONS,
} from "~/features/patients/config/patients";
import {
  useDocuments,
  useRelationships,
} from "~/features/patients/hooks/use-patient-record-sections";
import { usePatientDetail } from "~/features/patients/hooks/use-patients";
import { readRecordSection } from "~/features/patients/utilities/record-section";
import { RecordAccessGate } from "~/features/sensitive-records/components/record-access-gate";
import { SensitivityPanel } from "~/features/sensitive-records/components/sensitivity-panel";
import { useWorkspace } from "~/shared/workspace/workspace-context";
import { PatientBillsSection } from "~/features/billing/components/patient-bills-section";

const NOT_FOUND_CODES = ["PATIENT_NOT_FOUND", "NOT_FOUND"];

/**
 * One patient's record: the banner, then tabs for the overview, family and
 * contacts, consents and documents. The open tab is kept in the address as
 * `?section=`, so it survives a reload and can be shared.
 */
export function PatientRecordPage({ patientId }: { patientId: string }) {
  const { permissions } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const searchParameters = useSearchParams();
  const canRead = permissions.includes(PATIENT_PERMISSIONS.read);
  const canReadClinical = permissions.includes(CLINICAL_SECTIONS_PERMISSION);
  const canOrder = permissions.includes(ORDER_PERMISSIONS.create);
  const canReadBills = permissions.includes(BILLS_SECTION_PERMISSION);
  const recordSections = PATIENT_RECORD_SECTIONS.filter(
    (recordSection) =>
      (!("clinical" in recordSection) || canReadClinical) &&
      (!("billing" in recordSection) || canReadBills)
  );
  const requestedSection = readRecordSection(searchParameters.get("section"));
  const section = recordSections.some(
    (recordSection) => recordSection.value === requestedSection
  )
    ? requestedSection
    : PATIENT_RECORD_SECTIONS[0].value;
  const patientQuery = usePatientDetail(patientId, canRead);
  const isRecordOpen = canRead && patientQuery.isSuccess;
  const relationshipsQuery = useRelationships(patientId, isRecordOpen);
  const documentsQuery = useDocuments(patientId, isRecordOpen);

  function openSection(nextSection: string) {
    const nextParameters = new URLSearchParams(searchParameters.toString());
    if (nextSection === PATIENT_RECORD_SECTIONS[0].value) {
      nextParameters.delete("section");
    } else {
      nextParameters.set("section", nextSection);
    }
    const query = nextParameters.toString();
    // The tabs are already on the page: change the address without asking
    // the server for the page again.
    window.history.replaceState(
      null,
      "",
      query ? `${pathname}?${query}` : pathname
    );
  }
  const patient = patientQuery.data;
  const mergedIntoId =
    patient?.status === "MERGED" ? patient.mergedIntoId : null;

  // A merged record was a duplicate: open the record it was merged into.
  useEffect(() => {
    if (mergedIntoId) {
      router.replace(HEALTH_SCHEDULE_ROUTES.patient(mergedIntoId));
    }
  }, [mergedIntoId, router]);

  const backLink = (
    <Link
      href={HEALTH_SCHEDULE_ROUTES.patients}
      className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      <ChevronLeftIcon aria-hidden="true" className="size-4" />
      Patients
    </Link>
  );

  if (!canRead) {
    return (
      <StateNotice tone="information" title="Your role cannot see patients">
        <p>
          Ask an organisation administrator to add the “Search patients”
          permission to your role.
        </p>
      </StateNotice>
    );
  }

  if (patientQuery.isPending || mergedIntoId) {
    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <LoadingPlaceholder
          label={
            mergedIntoId
              ? "Opening the record this one was merged into"
              : "Opening the record"
          }
          rows={[{ shape: "card" }, { shape: "card" }, { shape: "card" }]}
        />
      </div>
    );
  }

  if (patientQuery.isError) {
    const isNotFound =
      patientQuery.error instanceof PlatformApiError &&
      NOT_FOUND_CODES.includes(patientQuery.error.code ?? "");
    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <StateNotice
          tone="error"
          title={
            isNotFound
              ? "There is no such patient"
              : "We could not open this record"
          }
          action={
            !isNotFound && (
              <ActionButton
                type="button"
                variant="outline"
                onClick={() => void patientQuery.refetch()}
              >
                Try again
              </ActionButton>
            )
          }
        >
          <p>
            {isNotFound
              ? "The record may belong to another organisation, or the link is wrong. Search for the patient instead."
              : patientQuery.error.message}
          </p>
        </StateNotice>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {backLink}
      <div data-tour="patient-banner">
        <PatientBanner patient={patientQuery.data} />
      </div>
      <TodaysVisit patientId={patientQuery.data.id} />
      <div data-tour="patient-sections">
        <RecordTabs
          accessibleLabel="Patient record sections"
          value={section}
          onValueChange={openSection}
          tabs={recordSections.map((recordSection) => ({
            value: recordSection.value,
            label: recordSection.label,
            count:
              recordSection.value === "family"
                ? relationshipsQuery.data?.length
                : recordSection.value === "documents"
                  ? documentsQuery.data?.filter(
                      (document) => document.status !== "REMOVED"
                    ).length
                  : undefined,
            content:
              recordSection.value === "notes" ? (
                <RecordAccessGate patientId={patientId}>
                  <NotesSection patientId={patientId} />
                </RecordAccessGate>
              ) : recordSection.value === "problems" ? (
                <RecordAccessGate patientId={patientId}>
                  <ProblemsSection patientId={patientId} />
                </RecordAccessGate>
              ) : recordSection.value === "bills" ? (
                <PatientBillsSection
                  patientId={patientId}
                  patientName={describePatientFullName(patientQuery.data)}
                />
              ) : recordSection.value === "results" ? (
                <RecordAccessGate patientId={patientId}>
                  <div className="flex flex-col gap-6">
                    <PatientOrdersSection patientId={patientId} />
                    {canOrder && <OrderTestsPanel patientId={patientId} />}
                  </div>
                </RecordAccessGate>
              ) : recordSection.value === "timeline" ? (
                <TimelineSection patientId={patientId} />
              ) : recordSection.value === "family" ? (
                <FamilySection patientId={patientId} />
              ) : recordSection.value === "consents" ? (
                <ConsentsSection patient={patientQuery.data} />
              ) : recordSection.value === "documents" ? (
                <DocumentsSection patientId={patientId} />
              ) : (
                <div className="flex flex-col gap-6">
                  <DuplicatesPanel patient={patientQuery.data} />
                  <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <PatientDetailsSection patient={patientQuery.data} />
                    <div className="flex flex-col gap-6">
                      <AllergiesSection patientId={patientId} />
                      <CoverageSection patientId={patientId} />
                      {canReadClinical && (
                        <SensitivityPanel patientId={patientId} />
                      )}
                    </div>
                  </div>
                </div>
              ),
          }))}
        />
      </div>
      <PatientAppointments
        patient={{
          id: patientQuery.data.id,
          name: describePatientFullName(patientQuery.data),
          details: patientQuery.data.patientNumber,
        }}
      />
    </div>
  );
}
