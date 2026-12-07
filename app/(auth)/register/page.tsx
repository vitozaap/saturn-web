import type { Metadata } from "next"
import { UserPlus } from "lucide-react"

import { AuthHeading, AuthPanel, AuthSwitch } from "@/components/auth/auth-panel"
import { RegisterForm } from "@/components/forms/register"

export const metadata: Metadata = { title: "Criar conta" }

export default function Register() {
    return (
        <AuthPanel
            heading={<AuthHeading icon={UserPlus} title="Criar sua conta" description="Grátis e sem cartão. Leva menos de um minuto." />}
            below={<AuthSwitch question="Já tem uma conta?" href="/login" label="Entrar" />}
        >
            <RegisterForm />
        </AuthPanel>
    )
}
