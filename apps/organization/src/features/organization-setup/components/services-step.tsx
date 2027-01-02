"use client";

import { AddIcon, DeleteIcon, ImportSheetIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  servicesStepSchema,
  type ServiceValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createEmptyService,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

export function ServicesStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const services = draft.services;
  const { fieldErrors, validate, clearError } =
    useStepValidation(servicesStepSchema);
  const departmentOptions = draft.departments
    .filter((department) => department.selected)
    .map((department) => ({
      value: department.identifier,
      label: department.name,
    }));

  function updateService(index: number, changes: Partial<ServiceValues>) {
    updateSection("services", (current) =>
      current.map((service, serviceIndex) =>
        serviceIndex === index ? { ...service, ...changes } : service
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`services.${index}.${name}`);
    }
  }

  return (
    <SetupStepForm
      label="Services and price list"
      onContinue={() => {
        if (!validate({ services })) return false;
        completeStep("services");
        return true;
      }}
    >
      {departmentOptions.length === 0 && (
        <NoticeBanner tone="warning" title="No departments chosen yet">
          Choose your departments in step 3 so each service can be given one.
        </NoticeBanner>
      )}
      <ContentPanel
        elevation="flat"
        spacing="comfortable"
        className="border-0 bg-surface-form shadow-none"
        contentClassName="gap-9"
      >
        {services.length === 0 ? (
          <p className="text-muted-foreground">
            No services yet. Add the services patients can pay for.
          </p>
        ) : (
          <ul className="flex flex-col divide-y" aria-label="Services">
            {services.map((service, index) => {
              const path = (name: keyof ServiceValues) =>
                `services.${index}.${name}`;
              const serviceName = service.name.trim() || `service ${index + 1}`;
              return (
                <li
                  key={service.identifier}
                  className="grid items-start gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,1fr)_auto]"
                >
                  <TextField
                    id={fieldIdentifier(path("name"))}
                    label="Service"
                    required
                    placeholder="For example General consultation"
                    value={service.name}
                    error={fieldErrors[path("name")]}
                    onChange={(changeEvent) =>
                      updateService(index, { name: changeEvent.target.value })
                    }
                  />
                  <SelectField
                    id={fieldIdentifier(path("departmentIdentifier"))}
                    label="Department"
                    placeholder="Select a department"
                    required
                    options={departmentOptions}
                    value={service.departmentIdentifier}
                    error={fieldErrors[path("departmentIdentifier")]}
                    onValueChange={(value) =>
                      updateService(index, { departmentIdentifier: value })
                    }
                  />
                  <TextField
                    id={fieldIdentifier(path("price"))}
                    label="Price in naira (₦)"
                    required
                    inputMode="decimal"
                    placeholder="15000"
                    value={service.price}
                    error={fieldErrors[path("price")]}
                    onChange={(changeEvent) =>
                      updateService(index, { price: changeEvent.target.value })
                    }
                  />
                  <ActionButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${serviceName}`}
                    className="text-destructive hover:text-destructive md:mt-7"
                    onClick={() =>
                      updateSection("services", (current) =>
                        current.filter(
                          (candidate) =>
                            candidate.identifier !== service.identifier
                        )
                      )
                    }
                  >
                    <DeleteIcon aria-hidden="true" />
                  </ActionButton>
                </li>
              );
            })}
          </ul>
        )}
      </ContentPanel>
      <div className="flex flex-wrap gap-3">
        <ActionButton
          type="button"
          variant="outline"
          className="rounded-full"
          leadingIcon={<AddIcon />}
          onClick={() =>
            updateSection("services", (current) => [
              ...current,
              createEmptyService(),
            ])
          }
        >
          Add service
        </ActionButton>
        {/*
          The design's second action. It is deliberately inert for now: the
          button was asked for ahead of the import behind it. Reading a sheet
          into the price list, and showing what it found before anything is
          added, is still to be built, so this must not reach people setting
          their organisation up as it stands.
        */}
        <ActionButton
          type="button"
          variant="outline"
          className="rounded-full"
          leadingIcon={<ImportSheetIcon />}
        >
          Import from sheet
        </ActionButton>
      </div>
    </SetupStepForm>
  );
}
