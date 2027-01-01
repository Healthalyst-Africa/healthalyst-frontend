import type { ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

/**
 * The page that welcomes someone into a product's guided setup: a header, a
 * brand panel that keeps its place while the content scrolls beside it, and
 * the content itself.
 *
 * Measured from the Figma welcome frame, 1440px wide: a 101px header above a
 * 500px panel padded by 56px, with the content filling the remaining 940px
 * and padded by 60px on each side. The panel sits inset and rounded rather
 * than bleeding to the edges, which the frame draws flush. Below the large breakpoint the panel sits
 * above the content and loses its fixed height, so a narrow screen scrolls
 * through both in turn.
 */
export function SetupWelcomeLayout({
  brand,
  actions,
  panel,
  panelLabel,
  panelClassName,
  panelBackground,
  children,
}: {
  /** The organisation's logo, usually linking home. */
  brand: ReactNode;
  /** What sits at the end of the header, such as the account menu. */
  actions?: ReactNode;
  /** The brand panel's content. Its heading introduces the product. */
  panel: ReactNode;
  /** Names the panel for assistive technology, such as "About setup". */
  panelLabel: string;
  /** The panel's own background, which the product supplies. */
  panelClassName?: string;
  /**
   * What sits behind the panel's content: the product's own artwork or
   * photograph, positioned and layered by the product itself.
   */
  panelBackground?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-card text-foreground">
      <a
        href="#welcome-content"
        className="sr-only rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to the main content
      </a>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-[6.3125rem] max-w-[90rem] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
          {brand}
          {actions}
        </div>
      </header>
      {/*
        The content comes first here, and the panel moves to its left on large
        screens. A narrow screen then opens on the heading and the way in,
        rather than a panel the reader has to scroll past, and the page's one
        h1 is the first heading either way.
      */}
      <div className="mx-auto flex w-full max-w-[90rem] flex-col lg:flex-row lg:items-start">
        <main
          id="welcome-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-5 py-10 sm:px-8 lg:px-[3.75rem] lg:py-14"
        >
          {children}
        </main>
        <aside
          aria-label={panelLabel}
          className={cn(
            "relative isolate m-4 flex flex-col justify-between gap-12 overflow-hidden rounded-card-large p-8 sm:m-6 sm:p-14 lg:sticky lg:top-6 lg:order-first lg:h-[51.75rem] lg:w-[31.25rem] lg:shrink-0",
            panelClassName
          )}
        >
          {panelBackground}
          {panel}
        </aside>
      </div>
    </div>
  );
}
