import type { ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

type OnboardingLayoutProperties = {
  brand: ReactNode;
  actions?: ReactNode;
  /** Progress beside the content on large screens. */
  progress?: ReactNode;
  /** A compact form of the progress, pinned under the header on small screens. */
  compactProgress?: ReactNode;
  children: ReactNode;
};

/**
 * A spacious setup workspace with persistent account context and progress.
 * Measured from the Figma onboarding frames (1440 px wide): 30 px side
 * margins, a 330 px progress column, a 20 px gap and the content filling the
 * rest; wider screens keep that 1440 px frame centred.
 */
export function OnboardingLayout({
  brand,
  actions,
  progress,
  compactProgress,
  children,
}: OnboardingLayoutProperties) {
  return (
    <div className="min-h-dvh bg-card text-foreground">
      <a
        href="#onboarding-content"
        className="sr-only rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to setup content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex min-h-20 max-w-[90rem] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-[1.875rem]">
          {brand}
          {actions}
        </div>
      </header>
      {compactProgress && (
        <nav
          aria-label="Setup progress"
          className="sticky top-20 z-20 border-b border-border bg-card px-5 py-2 sm:px-8 lg:hidden"
        >
          {compactProgress}
        </nav>
      )}
      <div
        className={cn(
          "mx-auto grid w-full max-w-[90rem] gap-8 px-5 py-6 sm:px-8 lg:gap-5 lg:px-[1.875rem] lg:pb-12 lg:pt-[3.75rem]",
          progress && "lg:grid-cols-[20.625rem_minmax(0,1fr)]"
        )}
      >
        {progress && (
          <aside
            aria-label="Onboarding progress"
            className="hidden min-w-0 lg:block"
          >
            <div className="lg:sticky lg:top-28">{progress}</div>
          </aside>
        )}
        <main
          id="onboarding-content"
          className="min-w-0 scroll-mt-40 lg:scroll-mt-28"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
