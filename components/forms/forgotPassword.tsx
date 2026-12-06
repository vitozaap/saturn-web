"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { authClient } from "@/lib/auth"
import { Button } from "../ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { ForgotPasswordFormType, forgotPasswordSchema } from "./schemas"

export function ForgotPasswordForm({ defaultEmail = "" }: { defaultEmail?: string }) {
    const router = useRouter()
    const form = useForm<ForgotPasswordFormType>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: defaultEmail },
    })

    const onSubmit = async (data: ForgotPasswordFormType) => {
        // The API answers the same whether the account exists or not.
        const payload = await authClient.emailOtp.requestPasswordReset({ email: data.email })
        if (payload.error) {
            toast.error("Não foi possível enviar o código", { description: payload.error.message })
            return
        }
        router.push(`/reset-password?email=${encodeURIComponent(data.email)}`)
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
                <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="forgot-email">E-mail</FieldLabel>
                            <Input
                                id="forgot-email"
                                type="email"
                                autoComplete="email"
                                placeholder="voce@email.com"
                                aria-invalid={fieldState.invalid}
                                aria-describedby={fieldState.invalid ? "forgot-email-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="forgot-email-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Button type="submit" size="lg" className="mt-2 w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Enviando…" : "Enviar código"}
                </Button>
            </FieldGroup>
        </form>
    )
}
