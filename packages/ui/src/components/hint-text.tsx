import type { ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

/** A short tip, such as guidance under a field. */
export function HintText({
  id,
  children,
  className,
}: {
  /** Lets a control reference the tip with `aria-describedby`. */
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      id={id}
      className={cn(
        "text-base italic leading-normal text-muted-foreground",
        className
      )}
    >
      {children}
    </p>
  );
}
