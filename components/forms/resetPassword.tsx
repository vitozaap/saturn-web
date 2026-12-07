"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { authClient } from "@/lib/auth"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { PasswordInput } from "../ui/password-input"
import { formatCountdown, OtpField } from "./otp-field"
import { OTP_ERRORS, ResetPasswordFormType, resetPasswordSchema } from "./schemas"

const RESEND_COOLDOWN = 60

export function ResetPasswordForm({ email }: { email: string }) {
    const router = useRouter()
    const [cooldown, setCooldown] = useState(RESEND_COOLDOWN)
    const form = useForm<ResetPasswordFormType>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { otp: "", password: "", confirmPassword: "" },
    })

    useEffect(() => {
        if (cooldown <= 0) return
        const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
        return () => clearTimeout(timer)
    }, [cooldown])

    const onSubmit = async (data: ResetPasswordFormType) => {
        const payload = await authClient.emailOtp.resetPassword({ email, otp: data.otp, password: data.password })
        if (payload.error) {
            const code = payload.error.code ?? ""
            if (OTP_ERRORS[code]) {
                form.setError("otp", { message: OTP_ERRORS[code] })
                return
            }
            if (code === "PASSWORD_TOO_SHORT") {
                form.setError("password", { message: "A senha precisa ter 8 caracteres ou mais." })
                return
            }
            toast.error("Não foi possível salvar a senha", { description: payload.error.message })
            return
        }
        toast.success("Senha salva", { description: "Entre com a sua senha nova." })
        router.push("/login")
    }

    const onResend = async () => {
        const payload = await authClient.emailOtp.requestPasswordReset({ email })
        if (payload.error) {
            toast.error("Não foi possível reenviar o código", { description: payload.error.message })
            return
        }
        toast.success("Código reenviado", { description: `Enviamos um novo código para ${email}.` })
        setCooldown(RESEND_COOLDOWN)
        form.resetField("otp")
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
                <Controller
                    name="otp"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field>
                            <div className="flex items-center justify-between">
                                <FieldLabel htmlFor="reset-otp">Código do e-mail</FieldLabel>
                                {cooldown > 0 ? (
                                    <span className="text-xs text-muted-foreground">
                                        Reenviar em{" "}
                                        <span className="font-mono text-foreground tabular-nums">{formatCountdown(cooldown)}</span>
                                    </span>
                                ) : (
                                    <Button type="button" variant="link" size="sm" onClick={onResend}>
                                        Reenviar código
                                    </Button>
                                )}
                            </div>
                            <OtpField
                                id="reset-otp"
                                value={field.value}
                                onChange={(value) => {
                                    form.clearErrors("otp")
                                    field.onChange(value)
                                }}
                                error={fieldState.error?.message}
                            />
                        </Field>
                    )}
                />
                <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="reset-password">Nova senha</FieldLabel>
                            <PasswordInput
                                id="reset-password"
                                autoComplete="new-password"
                                aria-invalid={fieldState.invalid}
                                aria-describedby="reset-password-hint"
                                {...field}
                            />
                            {fieldState.invalid ? (
                                <FieldError id="reset-password-hint">{fieldState.error?.message}</FieldError>
                            ) : (
                                <FieldDescription id="reset-password-hint">Use 8 caracteres ou mais.</FieldDescription>
                            )}
                        </Field>
                    )}
                />
                <Controller
                    name="confirmPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="reset-confirm">Confirme a senha</FieldLabel>
                            <PasswordInput
                                id="reset-confirm"
                                autoComplete="new-password"
                                aria-invalid={fieldState.invalid}
                                aria-describedby={fieldState.invalid ? "reset-confirm-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="reset-confirm-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Button type="submit" size="lg" className="mt-2 w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Salvando…" : "Salvar senha"}
                </Button>
            </FieldGroup>
        </form>
    )
}
