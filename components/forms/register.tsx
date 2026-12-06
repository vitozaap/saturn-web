"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleAlert } from "lucide-react"

import { authClient } from "@/lib/auth"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { PasswordInput } from "../ui/password-input"
import { RegisterFormType, registerSchema } from "./schemas"

export function RegisterForm() {
    const router = useRouter()
    const [failure, setFailure] = useState<string | null>(null)
    const form = useForm<RegisterFormType>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: "", email: "", password: "" },
    })

    const onSubmit = async (data: RegisterFormType) => {
        setFailure(null)
        const payload = await authClient.signUp.email({
            email: data.email,
            name: data.name,
            password: data.password,
        })
        if (payload.error) {
            const code = payload.error.code ?? ""
            if (code.startsWith("USER_ALREADY_EXISTS")) {
                form.setError("email", { message: "Este e-mail já tem uma conta. Entre com ele ou use outro." })
                return
            }
            if (code === "PASSWORD_TOO_SHORT") {
                form.setError("password", { message: "A senha precisa ter 8 caracteres ou mais." })
                return
            }
            setFailure(payload.error.message ?? "Tente de novo em instantes.")
            return
        }
        // signUp does not create a session: the API requires email
        // verification, and the session lands on OTP verification.
        router.push(`/verify?email=${encodeURIComponent(data.email)}`)
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
                {failure && (
                    <Alert variant="destructive">
                        <CircleAlert />
                        <AlertContent>
                            <AlertTitle>Não deu pra criar a conta</AlertTitle>
                            <AlertDescription>{failure}</AlertDescription>
                        </AlertContent>
                    </Alert>
                )}
                <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="register-name">Nome</FieldLabel>
                            <Input
                                id="register-name"
                                autoComplete="name"
                                placeholder="Seu nome"
                                aria-invalid={fieldState.invalid}
                                aria-describedby={fieldState.invalid ? "register-name-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="register-name-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <div className="flex items-center justify-between">
                                <FieldLabel htmlFor="register-email">E-mail</FieldLabel>
                                {fieldState.error?.message?.startsWith("Este e-mail já tem") && (
                                    <Button variant="link" size="sm" nativeButton={false} render={<Link href="/login" />}>
                                        Entrar
                                    </Button>
                                )}
                            </div>
                            <Input
                                id="register-email"
                                type="email"
                                autoComplete="email"
                                placeholder="voce@email.com"
                                aria-invalid={fieldState.invalid}
                                aria-describedby={fieldState.invalid ? "register-email-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="register-email-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="register-password">Senha</FieldLabel>
                            <PasswordInput
                                id="register-password"
                                autoComplete="new-password"
                                placeholder="Crie uma senha"
                                aria-invalid={fieldState.invalid}
                                aria-describedby="register-password-hint"
                                {...field}
                            />
                            {/* The error replaces the hint instead of stacking under it. */}
                            {fieldState.invalid ? (
                                <FieldError id="register-password-hint">{fieldState.error?.message}</FieldError>
                            ) : (
                                <FieldDescription id="register-password-hint">8 caracteres ou mais.</FieldDescription>
                            )}
                        </Field>
                    )}
                />
                <Button type="submit" size="lg" className="mt-2 w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Criando…" : "Criar conta"}
                </Button>
            </FieldGroup>
        </form>
    )
}
