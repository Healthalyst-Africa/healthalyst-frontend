import type { CSSProperties, ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

/**
 * A row of form fields, side by side from tablet width and stacked on
 * phones. Use it where the fields of one record read as a line, such as a
 * person's title, first name and last name.
 */
export function FormFieldRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row", className)}>
      {children}
    </div>
  );
}

/**
 * One field in a `FormFieldRow`. Fields share the row equally; give `width`
 * in pixels to hold a short field, such as a title, to its own size. The
 * width applies from tablet width, since every field fills a phone's row.
 */
export function FormFieldCell({
  width,
  children,
  className,
}: {
  width?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0",
        width === undefined
          ? "flex-1"
          : "sm:w-[var(--form-field-cell-width)] sm:flex-none",
        className
      )}
      style={
        width === undefined
          ? undefined
          : ({ "--form-field-cell-width": `${width}px` } as CSSProperties)
      }
    >
      {children}
    </div>
  );
}
