"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: AlertDialogPrimitive.Trigger.Props) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

function AlertDialogPortal({ ...props }: AlertDialogPrimitive.Portal.Props) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={cn(
        // Scrim fades with the dialog (200/150ms, desktop) or the sheet (500/300ms, phones).
        "fixed inset-0 isolate z-50 bg-overlay data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        "max-md:duration-500 max-md:ease-(--ease-drawer) max-md:data-closed:duration-300 md:duration-200 md:ease-(--ease-out) md:data-closed:duration-150",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  size = "default",
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: "default" | "sm"
}) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          // Below md it is the bottom sheet of §5.12 (handle, stacked actions); from md, the centered dialog.
          // Motion (§8): the sheet rises from below the screen, 500ms in / 300ms out on the drawer curve;
          // the dialog grows from 96% at its center, 200ms in / 150ms out. Never from zero.
          "group/alert-dialog-content fixed z-50 flex w-full flex-col bg-popover text-popover-foreground outline-none",
          "max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-[calc(var(--radius-lg)*1.5)] max-md:border-t max-md:px-4 max-md:pt-3 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:duration-500 max-md:ease-(--ease-drawer) max-md:data-open:animate-in max-md:data-open:slide-in-from-bottom-full max-md:data-closed:animate-out max-md:data-closed:slide-out-to-bottom-full max-md:data-closed:duration-300",
          "max-md:before:mx-auto max-md:before:mb-4 max-md:before:block max-md:before:h-1 max-md:before:w-10 max-md:before:rounded-full max-md:before:bg-input",
          "md:top-1/2 md:left-1/2 md:max-w-[440px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg md:border md:p-6 md:shadow-card md:duration-200 md:ease-(--ease-out) md:data-open:animate-in md:data-open:fade-in-0 md:data-open:zoom-in-96 md:data-closed:animate-out md:data-closed:fade-out-0 md:data-closed:zoom-out-96 md:data-closed:duration-150",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "flex flex-col gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        // DOM order: safe exit first, destructive last. Desktop: destructive on the right.
        // Mobile sheet: stacked full-width, destructive on top.
        "mt-6 flex flex-col-reverse gap-2 max-md:*:h-11 max-md:*:w-full max-md:*:text-base md:flex-row md:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 grid size-11 place-items-center rounded-md border bg-background *:[svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "text-xl font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm leading-normal text-pretty text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
