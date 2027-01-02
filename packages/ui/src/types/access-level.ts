import type {
  StatusIcon,
  StatusTone,
} from "@okrenahealth/ui/types/status-tone";

/** One level in an access matrix, such as "Allowed", with its mark. */
export type AccessLevel = {
  value: string;
  label: string;
  icon: StatusIcon;
  tone: StatusTone;
};
