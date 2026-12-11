import { Suspense } from "react"
import { cookies } from "next/headers"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { getSession } from "@/lib/sessionServer"
import { AccountNav, AppSidebar, SidebarAccount } from "./app-sidebar"
import { AppTopbar } from "./app-topbar"
import { MobileHeader } from "./mobile-header"
import type { NavUser } from "./nav-model"

async function sessionUser() {
    const session = await getSession()
    return session.data?.user as NavUser | undefined
}

async function SessionAccount() {
    return <SidebarAccount user={await sessionUser()} />
}

async function SessionAccountNav() {
    return <AccountNav user={await sessionUser()} />
}

async function SessionMobileHeader() {
    return <MobileHeader user={await sessionUser()} />
}

/**
 * The app's frame on shadcn's Sidebar (`variant="inset"`, design system §6.1).
 * Desktop (lg+): the sidebar on the muted ground and the page in an inset card
 * with the AppTopbar; collapsing slides the sidebar off and the card takes the
 * width. Below lg: the mobile header, whose menu opens the sidebar as a drawer.
 * The open state lives in shadcn's `sidebar_state` cookie, read here so a
 * collapsed sidebar never flashes open. Only the session-bound parts wait for the session.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
    const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false"

    return (
        <SidebarProvider defaultOpen={defaultOpen} className="flex-1 max-lg:bg-background">
            <AppSidebar
                account={
                    <Suspense>
                        <SessionAccount />
                    </Suspense>
                }
                accountNav={
                    <Suspense fallback={<AccountNav user={undefined} pending />}>
                        <SessionAccountNav />
                    </Suspense>
                }
            />
            <SidebarInset className="min-w-0 lg:peer-data-[variant=inset]:m-2.5 lg:peer-data-[variant=inset]:ml-0 lg:peer-data-[variant=inset]:overflow-clip lg:peer-data-[variant=inset]:rounded-lg lg:peer-data-[variant=inset]:border lg:peer-data-[variant=inset]:shadow-card lg:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2.5">
                <Suspense fallback={<MobileHeader user={undefined} pending />}>
                    <SessionMobileHeader />
                </Suspense>
                <AppTopbar />
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
