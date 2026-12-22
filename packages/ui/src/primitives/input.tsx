"use client";

import * as React from "react";

import { cn } from "@okrenahealth/ui/lib/utilities";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...properties }, elementReference) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-14 w-full rounded-field border border-input bg-card hover:border-foreground/60 px-4 py-2 text-base leading-normal transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-base placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={elementReference}
        {...properties}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
