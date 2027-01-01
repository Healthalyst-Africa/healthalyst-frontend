"use client";

import {
  CompletedStepIcon,
  ContinueIcon,
  HealthScheduleIcon,
  TimeNeededIcon,
} from "@okrenahealth/icons";
import { ActionLink } from "@okrenahealth/ui/components/action-link";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { PreparationCardGrid } from "@okrenahealth/ui/components/preparation-card-grid";
import { SetupWelcomeLayout } from "@okrenahealth/ui/components/setup-welcome-layout";
import { RadiantArcsGradient } from "@okrenahealth/ui/illustrations/radiant-arcs-gradient";
import OkrenaHealthBrand from "~/components/ui/okrena-health-brand";
import {
  HERO_ARCS_STOPS,
  SETUP_PANEL_ARCS_CENTRE_BELOW_BOTTOM,
} from "~/config/hero-arcs";
import {
  SETUP_WELCOME_ASSURANCES,
  SETUP_WELCOME_DURATION,
  SETUP_WELCOME_PREPARATION,
  SETUP_WELCOME_PRODUCT,
} from "~/features/product-access/config/organization-setup-welcome";
import { SignOutControl } from "~/features/product-access/components/product-access-notice";
import { getOrganizationAppLinks } from "~/features/organization-access/services/organization-app-links";

/**
 * HealthSchedule's front door for an approved organisation that has not been
 * set up yet: how long the hub's wizard takes, what it will ask for, and the
 * way into it.
 *
 * HealthSchedule greets and explains; the organisation hub does the
 * configuring, so the only action here leaves for the hub. Until setup
 * finishes there is no branch, department, service or member for the
 * workspace to show.
 */
export function OrganizationSetupWelcome({
  organizationName,
}: {
  organizationName: string;
}) {
  const organizationAppLinks = getOrganizationAppLinks();

  return (
    <SetupWelcomeLayout
      panelLabel={`About setting up ${SETUP_WELCOME_PRODUCT.name}`}
      panelClassName="bg-primary text-primary-foreground"
      panelBackground={
        <RadiantArcsGradient
          className="-z-10"
          stops={HERO_ARCS_STOPS}
          centreBelowBottom={SETUP_PANEL_ARCS_CENTRE_BELOW_BOTTOM}
          scale="longerSide"
        />
      }
      brand={<OkrenaHealthBrand />}
      actions={<SignOutControl />}
      panel={<SetupWelcomePanel />}
    >
      <div className="flex max-w-[51.25rem] flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.625rem] font-bold leading-[1.2]">
            Welcome to {SETUP_WELCOME_PRODUCT.name}!
          </h1>
          <p className="text-base leading-[1.6] text-muted-foreground">
            We&rsquo;ve already taken care of part of {organizationName}&rsquo;s
            setup. Review the information provided and customize the remaining
            details to suit your facility.
          </p>
        </div>

        <NoticeBanner
          tone="warning"
          title={SETUP_WELCOME_DURATION.title}
          icon={<TimeNeededIcon aria-hidden="true" />}
          // The design gives this notice more room than an inline one
          // usually gets: 24px of padding and a 16px corner.
          className="rounded-[1rem] p-6 [&>svg]:left-6 [&>svg]:top-[1.4375rem] [&>svg]:size-5 [&>svg~*]:pl-9"
        >
          <p>{SETUP_WELCOME_DURATION.description}</p>
        </NoticeBanner>

        <section
          aria-labelledby="setup-preparation"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="setup-preparation"
              className="text-xl font-bold leading-[1.35]"
            >
              Before you get started
            </h2>
            <p className="text-[0.9375rem] leading-[1.55] text-muted-foreground">
              Have the following information ready to make your setup easier:
            </p>
          </div>
          <PreparationCardGrid
            cards={SETUP_WELCOME_PREPARATION.map((entry) => ({
              title: entry.title,
              description: entry.description,
              icon: <entry.icon aria-hidden="true" />,
            }))}
          />
        </section>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {organizationAppLinks ? (
            <ActionLink
              href={organizationAppLinks.organizationSetup}
              // Setup belongs to the hub, a separate application, so it
              // opens alongside HealthSchedule rather than replacing it.
              target="_blank"
              rel="noopener"
              className="h-12 px-7"
              trailingIcon={<ContinueIcon />}
            >
              Begin organization setup
              <span className="sr-only"> (opens in a new window)</span>
            </ActionLink>
          ) : (
            <NoticeBanner
              tone="warning"
              title="Setup cannot be opened from here"
            >
              <p>
                The address of your Okrena Health organisation account is not
                configured, so this page cannot link to it. Open your
                organisation account and finish setting {organizationName} up
                there.
              </p>
            </NoticeBanner>
          )}
          <p className="text-sm text-muted-foreground">
            You can save your progress and continue later.
          </p>
        </div>
      </div>
    </SetupWelcomeLayout>
  );
}

/** The product panel: what the wizard is for, and what it promises. */
function SetupWelcomePanel() {
  return (
    <>
      <div className="flex flex-col gap-10">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary-foreground/15 [&>svg]:size-6">
            <HealthScheduleIcon aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-lg font-bold leading-tight">
              {SETUP_WELCOME_PRODUCT.name}
            </span>
            <span className="text-xs text-primary-foreground/75">
              {SETUP_WELCOME_PRODUCT.attribution}
            </span>
          </span>
        </div>
        <div className="flex max-w-[24.25rem] flex-col gap-6">
          <h2 className="text-[2.5rem] font-bold leading-[1.2]">
            {SETUP_WELCOME_PRODUCT.heading}
          </h2>
          <p className="text-base leading-[1.6] text-primary-foreground/85">
            {SETUP_WELCOME_PRODUCT.description}
          </p>
        </div>
      </div>
      <ul className="flex max-w-[22rem] flex-col gap-4 border-t border-primary-foreground/20 pt-10">
        {SETUP_WELCOME_ASSURANCES.map((assurance) => (
          <li
            key={assurance}
            className="flex items-start gap-3 text-[0.9375rem] leading-[1.5]"
          >
            <CompletedStepIcon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <span>{assurance}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
