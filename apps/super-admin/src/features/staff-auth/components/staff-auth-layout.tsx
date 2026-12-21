import type { ReactNode, RefObject } from "react";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { SplitPanelLayout } from "@okrenahealth/ui/components/split-panel-layout";
import {
  StaffAuthBrand,
  StaffAuthShowcase,
} from "~/features/staff-auth/components/staff-auth-showcase";

type StaffAuthLayoutProperties = {
  title: string;
  description: string;
  headingReference: RefObject<HTMLHeadingElement | null>;
  footer?: ReactNode;
  /** Only sign-in shows the showcase; recovery pages centre the form instead. */
  showcaseVisible?: boolean;
  children: ReactNode;
};

/** Staff sign-in and account recovery page. */
export function StaffAuthLayout({
  title,
  description,
  headingReference,
  footer,
  showcaseVisible = true,
  children,
}: StaffAuthLayoutProperties) {
  return (
    <SplitPanelLayout
      className="bg-card"
      title={title}
      showcase={<StaffAuthShowcase />}
      showcaseVisible={showcaseVisible}
      showcaseClassName="bg-primary text-primary-foreground"
      showcaseLabel="Okrena Health company workspace"
      compactHeader={<StaffAuthBrand />}
      footer={footer}
    >
      <div className="flex flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <h2
            ref={headingReference}
            className="text-title font-bold outline-none"
            tabIndex={-1}
          >
            {title}
          </h2>
          <p className="max-w-sm text-lede text-muted-foreground">
            {description}
          </p>
        </header>
        <ContentPanel frame="wide-screens">{children}</ContentPanel>
      </div>
    </SplitPanelLayout>
  );
}
