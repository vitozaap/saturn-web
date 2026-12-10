import { Suspense } from "react"
import { cookies } from "next/headers"

import { getSession } from "@/lib/sessionServer"
import { AppSidebar } from "./app-sidebar"
import { AppTopbar } from "./app-topbar"
import { MobileHeader } from "./mobile-header"
import { SIDEBAR_COOKIE, type NavUser } from "./nav-model"
import { SidebarProvider } from "./sidebar-state"

/** Desktop: sticky to the viewport, so its foot sits at the bottom of the screen, not of the page. */
const desktopSidebar = "sticky top-0 hidden h-dvh lg:flex lg:group-data-[state=closed]/shell:hidden"

async function sessionUser() {
    const session = await getSession()
    return session.data?.user as NavUser | undefined
}

async function SessionSidebar() {
    return <AppSidebar id="app-sidebar" user={await sessionUser()} className={desktopSidebar} />
}

async function SessionMobileHeader() {
    return <MobileHeader user={await sessionUser()} />
}

/**
 * The app's frame. Desktop (lg+): a 256px sidebar and the page in an inset card
 * with the AppTopbar, over the muted ground; collapsed, the card takes the full
 * width. Below lg: the mobile header, whose menu opens the same sidebar in a drawer.
 * The page scrolls on the body. Only the session-bound parts wait for the session.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
    const defaultOpen = (await cookies()).get(SIDEBAR_COOKIE)?.value !== "closed"

    return (
        <SidebarProvider
            defaultOpen={defaultOpen}
            className="group/shell flex flex-1 flex-col bg-background lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:bg-muted lg:data-[state=closed]:grid-cols-[minmax(0,1fr)]"
        >
            <Suspense fallback={<MobileHeader user={undefined} pending />}>
                <SessionMobileHeader />
            </Suspense>
            <Suspense fallback={<AppSidebar id="app-sidebar" user={undefined} pending className={desktopSidebar} />}>
                <SessionSidebar />
            </Suspense>
            <div className="flex min-w-0 flex-1 flex-col lg:my-2.5 lg:mr-2.5 lg:min-h-[calc(100dvh-20px)] lg:overflow-clip lg:rounded-lg lg:border lg:bg-background lg:shadow-card lg:group-data-[state=closed]/shell:ml-2.5">
                <AppTopbar />
                {children}
            </div>
        </SidebarProvider>
    )
}
