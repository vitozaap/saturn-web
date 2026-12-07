"use client"

import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { authClient } from "@/lib/auth"
import { Button } from "../ui/button"
import { formatCountdown, OtpField } from "./otp-field"
import { OTP_ERRORS, OtpFormType, otpSchema } from "./schemas"

const RESEND_COOLDOWN = 60

export function OtpForm({ email }: { email: string }) {
    const [cooldown, setCooldown] = useState<number>(RESEND_COOLDOWN)
    const [resending, setResending] = useState<boolean>(false)
    const form = useForm<OtpFormType>({
        resolver: zodResolver(otpSchema),
        defaultValues: { otp: "" },
    })

    useEffect(() => {
        if (cooldown <= 0) return
        const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
        return () => clearTimeout(timer)
    }, [cooldown])

    const onSubmit = async (data: OtpFormType) => {
        const payload = await authClient.emailOtp.verifyEmail({
            email,
            otp: data.otp,
            fetchOptions: { credentials: "include" },
        })
        if (payload.error) {
            const code = payload.error.code
            // Keep the digits on screen in error, as in the design; typing again clears the state.
            form.setError("otp", { message: (code && OTP_ERRORS[code]) ?? payload.error.message ?? "Não foi possível verificar." })
            return
        }
        // Full navigation, not router.push: /history is guarded by server
        // components and has to see the session cookie this call just set.
        window.location.assign("/history")
    }

    const onResend = async () => {
        setResending(true)
        const payload = await authClient.emailOtp.sendVerificationOtp({
            email,
            type: "email-verification",
            fetchOptions: { credentials: "include" },
        })
        setResending(false)
        if (payload.error) {
            toast.error("Não foi possível reenviar o código", { description: payload.error.message })
            return
        }
        toast.success("Código reenviado", { description: `Enviamos um novo código para ${email}.` })
        setCooldown(RESEND_COOLDOWN)
        form.reset({ otp: "" })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
            <Controller
                name="otp"
                control={form.control}
                render={({ field, fieldState }) => (
                    <OtpField
                        id="verify-otp"
                        autoFocus
                        disabled={form.formState.isSubmitting}
                        value={field.value}
                        onChange={(value) => {
                            form.clearErrors("otp")
                            field.onChange(value)
                        }}
                        onComplete={form.handleSubmit(onSubmit)}
                        error={fieldState.error?.message}
                    />
                )}
            />
            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Verificando…" : "Verificar"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
                Não recebeu?{" "}
                {cooldown > 0 ? (
                    <span>
                        Reenviar em <span className="font-mono text-foreground tabular-nums">{formatCountdown(cooldown)}</span>
                    </span>
                ) : (
                    <Button type="button" variant="link" size="sm" disabled={resending} onClick={onResend}>
                        Reenviar código
                    </Button>
                )}
            </p>
        </form>
    )
}
