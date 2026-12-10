"use client"

import { useEffect } from "react"
import { CircleAlert, RotateCcw } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { AuthHeading } from "@/components/auth/auth-panel"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <AppMain className="flex justify-center">
            <div className="flex w-full max-w-[480px] items-center px-10 py-24 max-md:items-start max-md:px-4 max-md:py-8">
                <Card size="lg" className="w-full max-md:p-6">
                    <AuthHeading
                        icon={CircleAlert}
                        title="Algo quebrou por aqui"
                        description="Não foi você. Tente de novo; se continuar, recarregue a página."
                    />
                    <Button size="lg" className="mt-7 w-full" onClick={reset}>
                        <RotateCcw />
                        Tentar de novo
                    </Button>
                </Card>
            </div>
        </AppMain>
    )
}
