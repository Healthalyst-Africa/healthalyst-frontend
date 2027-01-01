import type { ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

/**
 * A group of related fields under a heading, two to a row from tablet width
 * and one to a row on phones. Give a field `sm:col-span-2` to span the row.
 *
 * The heading is optional, for the one section that fills a card already
 * named by its own heading: a second name there says nothing. Without it
 * this is a plain grid rather than a fieldset, since a fieldset with no
 * legend groups the fields for nobody.
 */
export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const fields = (
    <div
      className={cn(
        "grid gap-x-5 gap-y-4 sm:grid-cols-2",
        (title || description) && "mt-4"
      )}
    >
      {children}
    </div>
  );
  const shownDescription = description && (
    <p className="text-base leading-normal text-muted-foreground">
      {description}
    </p>
  );

  if (!title) {
    return (
      <div className={cn("min-w-0", className)}>
        {shownDescription}
        {fields}
      </div>
    );
  }

  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-1 text-base font-semibold text-foreground">
        {title}
      </legend>
      {shownDescription}
      {fields}
    </fieldset>
  );
}
