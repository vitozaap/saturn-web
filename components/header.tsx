import Link from "next/link"

import { getSession } from "@/lib/sessionServer"
import { HeaderActions, HeaderNav, MobileToolNav } from "./header-actions"
import { Logo } from "./logo"

function HeaderFrame({ children, below }: { children: React.ReactNode; below?: React.ReactNode }) {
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
            {below}
        </header>
    )
}

export async function Header() {
    const session = await getSession()
    const user = session.data?.user
    return (
        <HeaderFrame below={<MobileToolNav user={user} />}>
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
