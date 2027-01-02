import { HintText } from "@okrenahealth/ui/components/hint-text";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";

export function BeforeYouRegisterNotice() {
  return (
    <NoticeBanner tone="information" title="Before you register">
      <HintText>
        The organisation is active as soon as you register it, with one
        &ldquo;Head office&rdquo; branch at this address. A step asks for an
        authenticator code.
      </HintText>
    </NoticeBanner>
  );
}
