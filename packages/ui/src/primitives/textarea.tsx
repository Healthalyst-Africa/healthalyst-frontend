"use client";

import * as React from "react";

import { cn } from "@okrenahealth/ui/lib/utilities";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...properties }, elementReference) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[60px] w-full rounded-field border border-input transition-colors hover:border-foreground/60 bg-transparent px-3 py-2 text-base placeholder:text-xs placeholder:font-light placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      ref={elementReference}
      {...properties}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
