import type { Metadata } from "next"
import { KeyRound } from "lucide-react"

import { AuthHeading, AuthPanel, BackToLogin } from "@/components/auth/auth-panel"
import { ForgotPasswordForm } from "@/components/forms/forgotPassword"

export const metadata: Metadata = { title: "Esqueci a senha" }

export default async function ForgotPassword({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
    const { email } = await searchParams
    return (
        <AuthPanel
            heading={
                <AuthHeading
                    icon={KeyRound}
                    title="Esqueceu a senha?"
                    description="Digite o e-mail da sua conta. Enviamos um código para você criar uma senha nova."
                />
            }
            below={<BackToLogin />}
        >
            <ForgotPasswordForm defaultEmail={email} />
        </AuthPanel>
    )
}
