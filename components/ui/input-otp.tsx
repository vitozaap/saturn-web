"use client"

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"

import { cn } from "@/lib/utils"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "group/otp flex items-center justify-center gap-2.5 has-disabled:opacity-50",
        containerClassName
      )}
      spellCheck={false}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center", className)} {...props} />
}

/** One digit. The first slot of a group gets the left border and corners; the last, the right corners. */
function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative grid h-14 w-[46px] place-items-center border-y border-r border-input bg-card font-mono text-xl tabular-nums transition-[border-color,box-shadow] first:rounded-l-md first:border-l last:rounded-r-md",
        "data-[active=true]:z-10 data-[active=true]:border-l data-[active=true]:border-foreground data-[active=true]:ring-3 data-[active=true]:ring-ring/30",
        "aria-invalid:border-destructive aria-invalid:text-destructive data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="h-6 w-px animate-caret bg-foreground" />
        </div>
      )}
    </div>
  )
}

/** The dash between the two groups of three. */
function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" className={cn("h-0.5 w-2.5 rounded-full bg-input", className)} {...props} />
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
