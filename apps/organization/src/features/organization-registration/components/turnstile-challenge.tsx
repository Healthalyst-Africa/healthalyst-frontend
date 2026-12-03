"use client";

import { useTurnstileChallenge } from "~/features/organization-registration/hooks/use-turnstile-challenge";
import type { TurnstileChallengeProperties } from "~/features/organization-registration/types/turnstile";
import {
  TURNSTILE_SCRIPT_URL,
  TURNSTILE_STATUS_MESSAGES,
} from "~/features/organization-registration/config/turnstile";
import { describeTurnstileFailure } from "~/features/organization-registration/utilities/turnstile-failure";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import Script from "next/script";
import { LabelledControlGroup } from "@okrenahealth/ui/components/labelled-control-group";

export default function TurnstileChallenge({
  onResponseTokenChange,
  siteKey,
}: TurnstileChallengeProperties) {
  const {
    setIsScriptReady,
    verificationStatus,
    failure,
    containerReference,
    restartChallenge,
    canRestartChallenge,
    handleScriptError,
  } = useTurnstileChallenge({ onResponseTokenChange, siteKey });
  const statusMessage =
    verificationStatus === "error"
      ? describeTurnstileFailure(failure ?? { kind: "challenge-failed" })
      : TURNSTILE_STATUS_MESSAGES[verificationStatus];

  return (
    <LabelledControlGroup
      id="registration-captcha"
      title="Human verification"
      required
      message={
        siteKey
          ? statusMessage
          : "The human check is unavailable. Please try again later."
      }
      messageTone={
        !siteKey || verificationStatus === "error" ? "error" : "status"
      }
    >
      {siteKey && (
        <>
          <Script
            id="cloudflare-turnstile-script"
            src={TURNSTILE_SCRIPT_URL}
            strategy="afterInteractive"
            onReady={() => setIsScriptReady(true)}
            onError={handleScriptError}
          />
          <div ref={containerReference} className="min-h-[65px]" />
          {canRestartChallenge && (
            <ActionButton
              className="w-fit"
              size="small"
              type="button"
              variant="outline"
              onClick={restartChallenge}
            >
              Check again
            </ActionButton>
          )}
        </>
      )}
    </LabelledControlGroup>
  );
}
