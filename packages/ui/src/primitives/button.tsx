"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import {
  cva as createClassVariants,
  type VariantProps as VariantProperties,
} from "class-variance-authority";
import { cn } from "@okrenahealth/ui/lib/utilities";

const buttonVariants = createClassVariants(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        unstyled: "",
        default: "bg-primary text-primary-foreground hover:opacity-90",
        destructive:
          "bg-destructive text-destructive-foreground hover:opacity-90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        // An urgent action that is not the page's primary one, such as
        // emergency intake: outlined and lettered in the alert red.
        urgentOutline:
          "border border-urgent bg-background text-urgent hover:bg-urgent/5",
        secondary: "bg-secondary text-secondary-foreground hover:opacity-90",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        unstyled: "",
        default: "h-10 px-4 py-2",
        small: "h-9 px-4",
        // Page-header actions, at the 48 px height the designs draw.
        prominent: "h-12 gap-4 px-4",
        // Secondary actions inside a panel; still a 32 px touch target.
        compact: "h-8 gap-1.5 px-3 text-xs [&_svg]:size-3.5",
        // Full-width form actions wrap a long label instead of widening the page.
        large: "min-h-11 whitespace-normal px-8 py-2 text-center",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProperties
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProperties<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProperties>(
  (
    { asChild = false, className, variant, size, ...properties },
    elementReference
  ) => {
    const Component = asChild ? Slot : "button";

    return (
      <Component
        ref={elementReference}
        className={cn(buttonVariants({ variant, size }), className)}
        {...properties}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
