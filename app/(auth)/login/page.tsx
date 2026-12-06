import type { Metadata } from "next"
import { LogIn } from "lucide-react"

import { AuthHeading, AuthPanel, AuthSwitch } from "@/components/auth/auth-panel"
import { LoginForm } from "@/components/forms/login"

export const metadata: Metadata = { title: "Entrar" }

export default function Login() {
    return (
        <AuthPanel
            heading={<AuthHeading icon={LogIn} title="Entrar no Proteu" description="Bom te ver de novo. Use seu e-mail e sua senha." />}
            below={<AuthSwitch question="Ainda não tem conta?" href="/register" label="Criar conta" />}
        >
            <LoginForm />
        </AuthPanel>
    )
}
