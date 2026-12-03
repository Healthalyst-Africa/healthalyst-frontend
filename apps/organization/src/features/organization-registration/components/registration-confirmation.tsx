"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { EmailSentIllustration } from "@okrenahealth/ui/illustrations/email-sent-illustration";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { FormMessage } from "@okrenahealth/ui/components/form-message";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { useEmailVerificationResendMutation } from "~/features/authentication/hooks/use-email-verification";

/** Seconds before another confirmation email can be requested. */
const RESEND_WAIT_IN_SECONDS = 60;

const NEXT_STEPS = [
  {
    title: "Confirm your email address",
    description: "Open the link in the email. It can be used once.",
  },
  {
    title: "Set up an authenticator app",
    description:
      "The administrator account is protected with a code from an authenticator app.",
  },
  {
    title: "Okrena Health reviews your application",
    description: "Access opens once your organisation is approved.",
  },
] as const;

/**
 * Shown after `POST /v1/onboarding/registrations` succeeds. The API never
 * says whether the address already had an account, so neither does this
 * screen: it explains what happens next and offers to resend the link.
 */
export default function RegistrationConfirmation({
  emailAddress,
}: {
  emailAddress: string;
}) {
  const headingReference = useRef<HTMLHeadingElement>(null);
  const [secondsUntilResend, setSecondsUntilResend] = useState(0);
  const resendMutation = useEmailVerificationResendMutation();
  const resendError = resendMutation.error;

  useEffect(() => {
    headingReference.current?.focus();
  }, []);

  useEffect(() => {
    if (secondsUntilResend <= 0) return;
    const timer = window.setTimeout(
      () => setSecondsUntilResend((seconds) => seconds - 1),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [secondsUntilResend]);

  function requestNewLink() {
    resendMutation.mutate(emailAddress, {
      onSuccess: () => setSecondsUntilResend(RESEND_WAIT_IN_SECONDS),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <EmailSentIllustration className="h-auto w-24 sm:w-28" />
        <h2
          ref={headingReference}
          className="font-serif text-title font-normal outline-none"
          tabIndex={-1}
        >
          Check your email
        </h2>
        <p className="max-w-sm text-lede text-muted-foreground">
          If{" "}
          <span className="break-all font-medium text-foreground">
            {emailAddress}
          </span>{" "}
          can be used for a new account, we have sent it a confirmation link.
        </p>
      </div>

      <ContentPanel contentClassName="gap-6">
        <section aria-labelledby="registration-next-steps-heading">
          <h3
            id="registration-next-steps-heading"
            className="text-sm font-semibold"
          >
            What happens next
          </h3>
          <ol className="mt-4 flex flex-col gap-4">
            {NEXT_STEPS.map((step, stepIndex) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary"
                >
                  {stepIndex + 1}
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-sm font-light leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="registration-resend-heading"
          className="flex flex-col gap-3 border-t border-border pt-6"
        >
          <h3 id="registration-resend-heading" className="sr-only">
            Resend the confirmation email
          </h3>
          <p className="text-xs font-light leading-5 text-muted-foreground">
            No email after a few minutes? Check your spam folder, or request a
            new link.
          </p>
          <ActionButton
            className="w-full"
            size="large"
            type="button"
            variant="outline"
            disabled={secondsUntilResend > 0}
            isLoading={resendMutation.isPending}
            loadingText="Requesting a new link"
            onClick={requestNewLink}
          >
            {secondsUntilResend > 0
              ? `Request again in ${secondsUntilResend} seconds`
              : "Resend confirmation email"}
          </ActionButton>
          <p
            aria-live="polite"
            className="text-center text-xs font-light leading-5 text-muted-foreground"
          >
            {resendMutation.isSuccess
              ? "If an unconfirmed account uses that address, a new link is on its way."
              : ""}
          </p>
          {resendError && (
            <FormMessage
              tone="error"
              details={
                resendError instanceof PlatformApiError &&
                resendError.requestId && (
                  <p className="text-xs text-muted-foreground">
                    Reference for Okrena Health support:{" "}
                    <span className="font-mono">{resendError.requestId}</span>
                  </p>
                )
              }
            >
              {resendError.message}
            </FormMessage>
          )}
        </section>
      </ContentPanel>
    </div>
  );
}
