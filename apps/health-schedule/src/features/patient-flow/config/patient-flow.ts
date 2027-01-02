import {
  ArrivedIcon,
  CallPatientIcon,
  ConsultationIcon,
  EmergencyIcon,
  ExpectedArrivalsIcon,
  NotTriagedIcon,
  RoutineIcon,
  SeePatientIcon,
  UrgentIcon,
  VitalsIcon,
  WaitingPatientsIcon,
  WalkInIcon,
} from "@okrenahealth/icons";
import type {
  StatusPresentation,
  StatusTone,
} from "@okrenahealth/ui/types/status-tone";

/** HealthSchedule API paths for check-in, queues and today's appointments. */
export const PATIENT_FLOW_ENDPOINTS = {
  patients: "/v1/patients",
  temporaryPatient: "/v1/patients/temporary",
  checkIns: "/v1/queue/check-ins",
  queues: "/v1/queues",
  queueEntries: "/v1/queue/entries",
  callNext: "/v1/queue/call-next",
  callEntry: (entryId: string) =>
    `/v1/queue/entries/${encodeURIComponent(entryId)}/call`,
  startEntry: (entryId: string) =>
    `/v1/queue/entries/${encodeURIComponent(entryId)}/start`,
  skipEntry: (entryId: string) =>
    `/v1/queue/entries/${encodeURIComponent(entryId)}/skip`,
  transferEntry: (entryId: string) =>
    `/v1/queue/entries/${encodeURIComponent(entryId)}/transfer`,
  completeVisit: (visitId: string) =>
    `/v1/visits/${encodeURIComponent(visitId)}/complete`,
  visitLeft: (visitId: string) =>
    `/v1/visits/${encodeURIComponent(visitId)}/left`,
  visit: (visitId: string) => `/v1/visits/${encodeURIComponent(visitId)}`,
  visitBoard: "/v1/visits",
  dayBoard: "/v1/appointments/day-board",
} as const;

export const PATIENT_FLOW_PERMISSIONS = {
  checkIn: "queue:check-in",
  readQueues: "queue:read",
  manageQueues: "queue:manage",
  readPatients: "patient:read",
  registerPatients: "patient:create",
  readAppointments: "appointment:read",
} as const;

/**
 * Queues change as other staff work, so open screens check again on their
 * own. The front desk and queue boards refresh every 15 seconds.
 */
export const PATIENT_FLOW_REFRESH_MILLISECONDS = 15_000;

/** Patient search waits for a pause in typing, and needs two characters. */
export const PATIENT_SEARCH_CONFIGURATION = {
  minimumLength: 2,
  delayMilliseconds: 300,
  resultLimit: 10,
} as const;

export const QUEUE_KIND_LABELS = {
  TRIAGE: "Triage",
  CONSULTATION: "Doctor",
  DEPARTMENT: "Department",
} as const;

export const QUEUE_ENTRY_STATUS_PRESENTATION = {
  WAITING: { label: "Waiting", tone: "neutral", icon: WaitingPatientsIcon },
  CALLED: { label: "Called", tone: "information", icon: CallPatientIcon },
  IN_SERVICE: { label: "With staff", tone: "positive", icon: SeePatientIcon },
} as const satisfies Record<string, StatusPresentation>;

/**
 * Where a visit has got to, keyed `<queue>:<status>`, for the one column that
 * has to say it in a few words. Built from the queue the patient is in and
 * what is happening to them there.
 */
export const VISIT_STAGE_PRESENTATION = {
  "TRIAGE:WAITING": {
    label: "Awaiting triage",
    tone: "warning",
    icon: NotTriagedIcon,
  },
  "TRIAGE:CALLED": {
    label: "Called for triage",
    tone: "information",
    icon: CallPatientIcon,
  },
  "TRIAGE:IN_SERVICE": {
    label: "In triage",
    tone: "information",
    icon: VitalsIcon,
  },
  "CONSULTATION:WAITING": {
    label: "Awaiting a doctor",
    tone: "warning",
    icon: WaitingPatientsIcon,
  },
  "CONSULTATION:CALLED": {
    label: "Called in",
    tone: "information",
    icon: CallPatientIcon,
  },
  "CONSULTATION:IN_SERVICE": {
    label: "In consultation",
    tone: "positive",
    icon: ConsultationIcon,
  },
  "DEPARTMENT:WAITING": {
    label: "Awaiting a department",
    tone: "warning",
    icon: WaitingPatientsIcon,
  },
  "DEPARTMENT:CALLED": {
    label: "Called",
    tone: "information",
    icon: CallPatientIcon,
  },
  "DEPARTMENT:IN_SERVICE": {
    label: "With a department",
    tone: "positive",
    icon: SeePatientIcon,
  },
} as const satisfies Record<string, StatusPresentation>;

/** A visit whose patient is in the building but in no queue yet. */
export const NOT_IN_A_QUEUE_TAG = {
  label: "Not in a queue",
  tone: "neutral",
  icon: ArrivedIcon,
} as const satisfies StatusPresentation;

/** Triage bands, most urgent first; a siren marks an emergency everywhere. */
export const TRIAGE_BAND_PRESENTATION = {
  RED: { label: "Emergency", tone: "negative", icon: EmergencyIcon },
  YELLOW: { label: "Urgent", tone: "warning", icon: UrgentIcon },
  GREEN: { label: "Routine", tone: "neutral", icon: RoutineIcon },
} as const satisfies Record<string, StatusPresentation>;

/** How a patient came today, at the front desk. */
export const ARRIVAL_TAGS = {
  booked: { label: "Booked", tone: "information", icon: ExpectedArrivalsIcon },
  walkIn: { label: "Walk-in", tone: "neutral", icon: WalkInIcon },
} as const satisfies Record<string, StatusPresentation>;

/** A patient the nurse has not seen yet. */
export const NOT_TRIAGED_TAG = {
  label: "Not checked yet",
  tone: "neutral",
  icon: NotTriagedIcon,
} as const satisfies StatusPresentation;

/** Wait and visit clocks against the facility's targets. */
export const CLOCK_STATE_TONES = {
  GREEN: "neutral",
  AMBER: "warning",
  RED: "negative",
} as const satisfies Record<string, StatusTone>;

export const PATIENT_SEX_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "unknown", label: "Not known" },
] as const;

export const CHECK_IN_NOTE_MAXIMUM_LENGTH = 500;
export const UNKNOWN_PATIENT_LABEL_LENGTH = {
  minimum: 3,
  maximum: 100,
} as const;
export const PATIENT_AGE_MAXIMUM_YEARS = 130;

/** Why a patient left without being seen: optional, kept with the visit. */
export const LEFT_REASON_MAXIMUM_LENGTH = 500;
