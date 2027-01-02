"use client";

import { useState } from "react";
import { EmergencyIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import {
  CheckInDialog,
  type CheckInCandidate,
} from "~/features/patient-flow/components/check-in-dialog";
import { UnknownPatientDialog } from "~/features/patient-flow/components/unknown-patient-dialog";
import { PATIENT_FLOW_PERMISSIONS } from "~/features/patient-flow/config/patient-flow";
import { useDayBoard } from "~/features/patient-flow/hooks/use-patient-flow";
import { describePatientMatchName } from "~/features/patient-flow/utilities/front-desk";
import {
  buildQueueTargetOptions,
  readQueueTargetChoices,
} from "~/features/patient-flow/utilities/queue-targets";
import { useWorkspace } from "~/shared/workspace/workspace-context";

/**
 * Takes in someone who arrives needing care before anybody knows who they
 * are: it registers them without a name and then opens their visit, so they
 * are in a queue rather than waiting at the desk to be identified. The
 * record is a real one and can be merged with theirs once it is found.
 */
export function EmergencyIntakeAction() {
  const { permissions, branchSelection } = useWorkspace();
  const branch =
    branchSelection.status === "selected" ? branchSelection.branch : null;
  const canRegister =
    permissions.includes(PATIENT_FLOW_PERMISSIONS.registerPatients) &&
    permissions.includes(PATIENT_FLOW_PERMISSIONS.checkIn);

  const [isRegistering, setIsRegistering] = useState(false);
  const [candidate, setCandidate] = useState<CheckInCandidate | null>(null);

  // The same query the dashboard reads, so the queues a patient can be sent
  // to are the ones today's calendars and departments actually offer.
  const dayBoardQuery = useDayBoard(
    branch?.id ?? "",
    branch !== null &&
      canRegister &&
      permissions.includes(PATIENT_FLOW_PERMISSIONS.readAppointments)
  );

  if (!branch || !canRegister) return null;

  const queueTargetOptions = buildQueueTargetOptions(
    readQueueTargetChoices(dayBoardQuery.data, branch.departments)
  );

  return (
    <>
      <ActionButton
        type="button"
        variant="urgentOutline"
        size="prominent"
        leadingIcon={<EmergencyIcon aria-hidden="true" />}
        onClick={() => setIsRegistering(true)}
      >
        Emergency intake
      </ActionButton>
      <UnknownPatientDialog
        open={isRegistering}
        onOpenChange={setIsRegistering}
        onRegistered={(patient) =>
          setCandidate({
            arrival: { kind: "walk-in", patientId: patient.id },
            patientId: patient.id,
            patientName: describePatientMatchName(patient),
            details: `${patient.patientNumber} · Emergency intake, no appointment`,
          })
        }
      />
      <CheckInDialog
        candidate={candidate}
        onOpenChange={(open) => {
          if (!open) setCandidate(null);
        }}
        branchId={branch.id}
        queueTargetOptions={queueTargetOptions}
      />
    </>
  );
}
