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
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { PasswordInput } from "../ui/password-input"
import { LoginFormType, loginSchema } from "./schemas"

type Failure = { title: string; description: string; wrongCredentials: boolean }

export function LoginForm() {
    const router = useRouter()
    const [failure, setFailure] = useState<Failure | null>(null)
    const form = useForm<LoginFormType>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    })

    const onSubmit = async (data: LoginFormType) => {
        setFailure(null)
        const payload = await authClient.signIn.email({
            email: data.email,
            password: data.password,
            rememberMe: true,
            fetchOptions: { credentials: "include" },
        })
        if (payload.error) {
            // The API resends the OTP on this error, so send the user to it.
            if (payload.error.code === "EMAIL_NOT_VERIFIED") {
                router.push(`/verify?email=${encodeURIComponent(data.email)}`)
                return
            }
            if (payload.error.code === "INVALID_EMAIL_OR_PASSWORD") {
                setFailure({
                    title: "E-mail ou senha incorretos",
                    description: "Confira os dados e tente de novo. Se não lembrar a senha, redefina abaixo.",
                    wrongCredentials: true,
                })
                return
            }
            setFailure({
                title: "Não deu pra entrar",
                description: payload.error.message ?? "Tente de novo em instantes.",
                wrongCredentials: false,
            })
            return
        }
        // Full navigation, not router.push: /history is guarded by server
        // components and has to see the session cookie this call just set.
        window.location.assign("/history")
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
                {failure && (
                    <Alert variant="destructive">
                        <CircleAlert />
                        <AlertContent>
                            <AlertTitle>{failure.title}</AlertTitle>
                            <AlertDescription>{failure.description}</AlertDescription>
                        </AlertContent>
                    </Alert>
                )}
                <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="login-email">E-mail</FieldLabel>
                            <Input
                                id="login-email"
                                type="email"
                                autoComplete="email"
                                placeholder="voce@email.com"
                                aria-invalid={fieldState.invalid}
                                aria-describedby={fieldState.invalid ? "login-email-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="login-email-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid || failure?.wrongCredentials}>
                            <div className="flex items-center justify-between">
                                <FieldLabel htmlFor="login-password">Senha</FieldLabel>
                                <Button variant="link" size="sm" nativeButton={false} render={<Link href="/forgot-password" />}>
                                    Esqueci a senha
                                </Button>
                            </div>
                            <PasswordInput
                                id="login-password"
                                autoComplete="current-password"
                                placeholder="Sua senha"
                                aria-invalid={fieldState.invalid || failure?.wrongCredentials}
                                aria-describedby={fieldState.invalid ? "login-password-error" : undefined}
                                {...field}
                            />
                            {fieldState.invalid && <FieldError id="login-password-error">{fieldState.error?.message}</FieldError>}
                        </Field>
                    )}
                />
                <Button type="submit" size="lg" className="mt-2 w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Entrando…" : "Entrar"}
                </Button>
            </FieldGroup>
        </form>
    )
}
