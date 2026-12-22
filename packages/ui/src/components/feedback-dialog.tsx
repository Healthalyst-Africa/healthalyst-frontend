"use client";

import type { ReactNode } from "react";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@okrenahealth/ui/primitives/dialog";
import { ActionFailedIllustration } from "@okrenahealth/ui/illustrations/action-failed-illustration";
import { AttentionNeededIllustration } from "@okrenahealth/ui/illustrations/attention-needed-illustration";
import { DocumentsCompleteIllustration } from "@okrenahealth/ui/illustrations/documents-complete-illustration";

type FeedbackDialogTone = "success" | "error" | "warning" | "information";

const DEFAULT_ILLUSTRATIONS: Record<FeedbackDialogTone, ReactNode> = {
  success: <DocumentsCompleteIllustration />,
  error: <ActionFailedIllustration />,
  warning: <AttentionNeededIllustration />,
  information: undefined,
};

type FeedbackDialogAction = {
  label: string;
  onSelect: () => void;
  isLoading?: boolean;
  loadingText?: string;
};

type FeedbackDialogProperties = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `success` confirms, `error` reports a failure, `warning` asks for care. */
  tone: FeedbackDialogTone;
  title: string;
  description: ReactNode;
  /** The main next step; defaults to closing the dialog. */
  primaryAction?: FeedbackDialogAction;
  /** An optional alternative, such as "Close" beside "Try again". */
  secondaryAction?: FeedbackDialogAction;
  /** Replaces the tone's illustration, from `@okrenahealth/ui/illustrations/*`. */
  illustration?: ReactNode;
};

/**
 * A focused confirmation of the outcome of an important action, such as a
 * submitted application or a failed payment, with an illustration for its tone.
 */
export function FeedbackDialog({
  open,
  onOpenChange,
  tone,
  title,
  description,
  primaryAction,
  secondaryAction,
  illustration,
}: FeedbackDialogProperties) {
  const shownIllustration = illustration ?? DEFAULT_ILLUSTRATIONS[tone];
  const closeDialog = () => onOpenChange(false);
  const mainAction = primaryAction ?? { label: "Close", onSelect: closeDialog };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* The extra top padding keeps the title clear of the close button at top-4. */}
      <DialogContent
        className="max-w-md gap-6 rounded-2xl px-6 pb-6 pt-12 sm:rounded-2xl"
        role={tone === "error" ? "alertdialog" : "dialog"}
      >
        <DialogHeader className="items-center gap-2 text-center sm:text-center">
          <DialogTitle className="text-2xl font-bold leading-tight tracking-normal">
            {title}
          </DialogTitle>
          {shownIllustration && (
            <div
              aria-hidden="true"
              className="my-1 w-20 [&_svg]:h-auto [&_svg]:w-full"
            >
              {shownIllustration}
            </div>
          )}
          <DialogDescription className="max-w-sm leading-6">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:justify-center sm:space-x-0">
          {secondaryAction && (
            <ActionButton
              type="button"
              variant="outline"
              isLoading={secondaryAction.isLoading}
              loadingText={secondaryAction.loadingText}
              onClick={secondaryAction.onSelect}
            >
              {secondaryAction.label}
            </ActionButton>
          )}
          <ActionButton
            type="button"
            variant={tone === "error" ? "destructive" : "default"}
            isLoading={mainAction.isLoading}
            loadingText={mainAction.loadingText}
            onClick={mainAction.onSelect}
          >
            {mainAction.label}
          </ActionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export type {
  FeedbackDialogAction,
  FeedbackDialogProperties,
  FeedbackDialogTone,
};
