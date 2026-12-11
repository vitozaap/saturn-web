import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

/** The account block without an account: a white card with Entrar and Criar conta. */
export function SidebarGuest({ onNavigate }: { onNavigate?: () => void }) {
    return (
        <div className="flex flex-col gap-1 rounded-md bg-card p-3.5 shadow-[0_0_0_1px_var(--color-border),0_1px_2px_rgb(17_17_16/0.04)]">
            <p className="text-sm leading-[1.3] font-semibold tracking-tight">Crie ou entre em sua conta</p>
            <p className="text-xs leading-normal text-muted-foreground">
                Até 500 MB por arquivo. Entre para guardar e ver o seu histórico.
            </p>
            <div className="mt-2.5 flex flex-col gap-1.5">
                <Link href="/login" onClick={onNavigate} className={buttonVariants({ size: "sm", className: "w-full" })}>
                    Entrar
                </Link>
                <Link href="/register" onClick={onNavigate} className={buttonVariants({ variant: "outline", size: "sm", className: "w-full" })}>
                    Criar conta
                </Link>
            </div>
        </div>
    )
}
