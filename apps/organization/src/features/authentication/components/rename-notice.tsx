import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { RENAME_NOTICE } from "~/features/authentication/config/rename-notice";

/** Explains, once, why everyone signs in again after the rename. */
export function RenameNotice() {
  return (
    <NoticeBanner tone="information" title={RENAME_NOTICE.title}>
      <p>{RENAME_NOTICE.description}</p>
    </NoticeBanner>
  );
}
