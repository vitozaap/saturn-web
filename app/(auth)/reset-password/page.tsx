import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { LockKeyhole } from "lucide-react"

import { AuthHeading, AuthPanel, BackToLogin, EmailChip } from "@/components/auth/auth-panel"
import { ResetPasswordForm } from "@/components/forms/resetPassword"

export const metadata: Metadata = { title: "Redefinir senha" }

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
    const { email } = await searchParams
    if (!email) redirect("/forgot-password")

    return (
        <AuthPanel
            heading={
                <>
                    <AuthHeading
                        icon={LockKeyhole}
                        title="Redefinir senha"
                        description="Digite o código que enviamos para o seu e-mail e escolha uma senha nova."
                    />
                    <EmailChip email={email} changeHref={`/forgot-password?email=${encodeURIComponent(email)}`} />
                </>
            }
            below={<BackToLogin />}
        >
            <ResetPasswordForm email={email} />
        </AuthPanel>
    )
}
