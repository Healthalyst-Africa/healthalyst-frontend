"use client";

import type { ReactNode } from "react";
import { PrimaryIcon, DeleteIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { StatusLabel } from "@okrenahealth/ui/components/status-label";

/** One entry in a list the person builds, such as a branch or a ward. */
export function SetupEntryCard({
  heading,
  icon,
  isMain,
  subtitle,
  removeLabel,
  onRemove,
  children,
}: {
  heading: string;
  /** An icon shown before the heading, such as a building for a branch. */
  icon?: ReactNode;
  /** Shows a "Main Branch" tag on the subtitle line when true. */
  isMain?: boolean;
  /** A short descriptor shown below the heading, such as "Mushin-Lagos". */
  subtitle?: string;
  /** Names what "Remove" removes, such as "Remove Ward A". */
  removeLabel: string;
  /** Leave out when the entry cannot be removed. */
  onRemove?: () => void;
  children: ReactNode;
}) {
  const subtitleContent =
    subtitle || isMain ? (
      <span className="inline-flex items-center gap-2">
        {subtitle && <span>{subtitle}</span>}
        {isMain && (
          <StatusLabel
            label="Main Branch"
            tone="highlight"
            icon={PrimaryIcon}
            className="border-transparent bg-gold text-white"
          />
        )}
      </span>
    ) : undefined;

  return (
    <ContentPanel
      heading={
        icon ? (
          <span className="inline-flex items-center gap-2">
            {icon}
            {heading}
          </span>
        ) : (
          heading
        )
      }
      description={subtitleContent}
      headingLevel={2}
      elevation="flat"
      spacing="compact"
      className="border-0 bg-surface-form"
      headingAccessory={
        onRemove && (
          <ActionButton
            type="button"
            variant="ghost"
            size="icon"
            aria-label={removeLabel}
            className="text-destructive hover:text-destructive"
            onClick={onRemove}
          >
            <DeleteIcon aria-hidden="true" />
          </ActionButton>
        )
      }
    >
      {children}
    </ContentPanel>
  );
}
