import Link from "next/link"

import { getSession } from "@/lib/sessionServer"
import { HeaderActions, HeaderNav } from "./header-actions"
import { Logo } from "./logo"

function HeaderFrame({ children }: { children: React.ReactNode }) {
    return (
        <header className="border-b">
            <div className="mx-auto flex h-14 w-full max-w-app items-center gap-8 px-4 md:h-16 md:px-gutter">
                <Link
                    href="/"
                    aria-label="Proteu, início"
                    className="flex items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
                >
                    <Logo />
                </Link>
                {children}
            </div>
        </header>
    )
}

export async function Header() {
    const session = await getSession()
    const user = session.data?.user
    return (
        <HeaderFrame>
            <HeaderNav user={user} />
            <HeaderActions user={user} />
        </HeaderFrame>
    )
}

/** Suspense fallback while the session loads: the brand is real, the actions are a placeholder. */
export function HeaderFallback() {
    return (
        <HeaderFrame>
            <div className="ml-auto h-8 w-20 animate-pulse rounded-md bg-muted" role="status" aria-label="Carregando" />
        </HeaderFrame>
    )
}
