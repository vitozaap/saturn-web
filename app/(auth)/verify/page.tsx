import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Mail } from "lucide-react"

import { AuthHeading, AuthPanel, BackToLogin, EmailChip } from "@/components/auth/auth-panel"
import { OtpForm } from "@/components/forms/otpForm"

export const metadata: Metadata = { title: "Verificar e-mail" }

export default async function Verify({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
    const { email } = await searchParams
    if (!email) redirect("/register")

    return (
        <AuthPanel
            heading={
                <>
                    <AuthHeading
                        icon={Mail}
                        title="Verifique seu e-mail"
                        description="Enviamos um código de 6 dígitos para o endereço abaixo. Ele vale por 5 minutos."
                    />
                    <EmailChip email={email} changeHref="/register" />
                </>
            }
            below={<BackToLogin />}
        >
            <OtpForm email={email} />
        </AuthPanel>
    )
}
