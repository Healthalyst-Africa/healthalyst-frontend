"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import {
  cva as createClassVariants,
  type VariantProps as VariantProperties,
} from "class-variance-authority";
import { CloseIcon } from "@okrenahealth/icons";

import { cn } from "@okrenahealth/ui/lib/utilities";
import { useReturnFocus } from "@okrenahealth/ui/hooks/use-return-focus";

const Sheet = SheetPrimitive.Root;

const SheetTrigger = SheetPrimitive.Trigger;

const SheetClose = SheetPrimitive.Close;

const SheetPortal = SheetPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...properties }, elementReference) => (
  <SheetPrimitive.Overlay
    className={cn(
      "fixed inset-0 z-50 h-dvh w-screen bg-foreground/30 backdrop-blur-sm motion-reduce:animate-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...properties}
    ref={elementReference}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

const sheetVariants = createClassVariants(
  "fixed z-50 outline-none motion-reduce:animate-none motion-reduce:transition-none gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
  {
    variants: {
      // The edge facing the page is rounded.
      side: {
        top: "inset-x-0 top-0 rounded-b-xl border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-0 bottom-0 rounded-t-xl border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full w-3/4 rounded-r-xl border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
        right:
          "inset-y-0 right-0 h-full w-3/4 rounded-l-xl border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
      },
    },
    defaultVariants: {
      side: "right",
    },
  }
);

interface SheetContentProperties
  extends
    React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProperties<typeof sheetVariants> {}

/**
 * Focuses the sheet itself when it opens, so the close button does not show
 * its focus ring before anyone uses the keyboard.
 */
function focusSheetOnOpen(focusEvent: Event) {
  focusEvent.preventDefault();
  if (focusEvent.currentTarget instanceof HTMLElement) {
    focusEvent.currentTarget.focus({ preventScroll: true });
  }
}

const SheetContent = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Content>,
  SheetContentProperties
>(
  (
    {
      side = "right",
      className,
      children,
      onOpenAutoFocus = focusSheetOnOpen,
      onCloseAutoFocus,
      ...properties
    },
    elementReference
  ) => {
    const focusHandlers = useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus });
    return (
      <SheetPortal>
        <SheetOverlay />
        <SheetPrimitive.Content
          ref={elementReference}
          className={cn(sheetVariants({ side }), className)}
          onOpenAutoFocus={focusHandlers.onOpenAutoFocus}
          onCloseAutoFocus={focusHandlers.onCloseAutoFocus}
          {...properties}
        >
          <SheetPrimitive.Close className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full opacity-70 ring-offset-background transition-opacity hover:bg-secondary hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none sm:right-3 sm:top-3 sm:size-9">
            <CloseIcon className="size-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
          {children}
        </SheetPrimitive.Content>
      </SheetPortal>
    );
  }
);
SheetContent.displayName = SheetPrimitive.Content.displayName;

const SheetHeader = ({
  className,
  ...properties
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
    {...properties}
  />
);
SheetHeader.displayName = "SheetHeader";

const SheetFooter = ({
  className,
  ...properties
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-2",
      className
    )}
    {...properties}
  />
);
SheetFooter.displayName = "SheetFooter";

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...properties }, elementReference) => (
  <SheetPrimitive.Title
    ref={elementReference}
    className={cn("text-lg font-semibold text-foreground", className)}
    {...properties}
  />
));
SheetTitle.displayName = SheetPrimitive.Title.displayName;

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...properties }, elementReference) => (
  <SheetPrimitive.Description
    ref={elementReference}
    className={cn("text-sm text-muted-foreground", className)}
    {...properties}
  />
));
SheetDescription.displayName = SheetPrimitive.Description.displayName;

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
