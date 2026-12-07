"use client"

import { REGEXP_ONLY_DIGITS } from "input-otp"
import { CircleAlert } from "lucide-react"

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "../ui/input-otp"

export const OTP_LENGTH = 6

/** Six digits in two groups of three. `error` puts the slots in error and shows the message under them. */
export function OtpField({
    id,
    value,
    onChange,
    onComplete,
    disabled,
    error,
    autoFocus,
}: {
    id: string
    value: string
    onChange: (value: string) => void
    onComplete?: () => void
    disabled?: boolean
    error?: string
    autoFocus?: boolean
}) {
    const invalid = Boolean(error)
    return (
        <div className="flex flex-col items-center gap-3">
            <InputOTP
                id={id}
                maxLength={OTP_LENGTH}
                pattern={REGEXP_ONLY_DIGITS}
                autoFocus={autoFocus}
                disabled={disabled}
                value={value}
                onChange={onChange}
                onComplete={onComplete}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${id}-error` : undefined}
            >
                <InputOTPGroup>
                    {[0, 1, 2].map((index) => (
                        <InputOTPSlot key={index} index={index} aria-invalid={invalid} />
                    ))}
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                    {[3, 4, 5].map((index) => (
                        <InputOTPSlot key={index} index={index} aria-invalid={invalid} />
                    ))}
                </InputOTPGroup>
            </InputOTP>
            {invalid && (
                <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" />
                    {error}
                </p>
            )}
        </div>
    )
}

/** "0:38" for the resend countdown. */
export function formatCountdown(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}
