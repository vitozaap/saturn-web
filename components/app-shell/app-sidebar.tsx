"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Moon, Sun, X } from "lucide-react"

import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { cn, touchTarget } from "@/lib/utils"
import { ACCOUNT, INFO, isActive, isSignedIn, TOOLS, type NavItem, type NavUser } from "./nav-model"
import { SidebarGuest } from "./sidebar-guest"
import { SidebarUser } from "./sidebar-user"

/**
 * Canvas SidebarItem on top of shadcn's SidebarMenuButton: 34px, 16px icon,
 * muted label; the current page is a white card with a hairline.
 */
const itemClass =
    "h-[34px] gap-2.5 rounded-md px-2 py-0 font-medium text-muted-foreground transition-[color,background-color] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/45 active:bg-secondary active:text-foreground data-active:bg-card data-active:font-medium data-active:text-foreground data-active:shadow-[0_0_0_1px_var(--color-border),0_1px_2px_rgb(17_17_16/0.05)] aria-disabled:opacity-70 max-lg:after:absolute max-lg:after:inset-x-0 max-lg:after:-inset-y-[5px] max-lg:after:content-['']"

const groupLabelClass = "h-7 rounded-none px-2 text-muted-foreground"

type AppSidebarProps = {
    /** The account block (SidebarAccount), streamed in once the session is known. */
    account: React.ReactNode
    /** The "Sua conta" items (AccountNav), likewise. */
    accountNav: React.ReactNode
}

/**
 * shadcn Sidebar, `variant="inset"` (S4): logo, account, Ferramentas, Sua conta
 * and the help foot. Desktop: fixed on the left, collapses offcanvas. Below lg:
 * the same content in a drawer from the right.
 */
export function AppSidebar({ account, accountNav }: AppSidebarProps) {
    const pathname = usePathname()
    const { isMobile } = useSidebar()
    const closeDrawer = useCloseDrawer()

    return (
        <Sidebar id="app-sidebar" variant="inset" side={isMobile ? "right" : "left"} className="p-0">
            {/* On phones pt-1.5 puts the logo row on the mobile header's center line, so the X sits where the menu button was. */}
            <SidebarHeader className={cn("gap-1 p-2.5 pb-0", isMobile && "pt-1.5")}>
                <div className="flex h-11 shrink-0 items-center justify-between px-2.5">
                    <Link
                        href="/"
                        aria-label="Proteu, início"
                        onClick={closeDrawer}
                        className="flex items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
                    >
                        <Logo size="sm" />
                    </Link>
                    {isMobile && (
                        <Button variant="ghost" size="icon" aria-label="Fechar menu" onClick={closeDrawer} className={cn("-mr-1", touchTarget)}>
                            <X />
                        </Button>
                    )}
                </div>
                {account}
            </SidebarHeader>

            <SidebarContent className="gap-[22px] px-2.5 pt-[22px]">
                <SidebarGroup role="navigation" aria-label="Ferramentas" className="p-0">
                    <SidebarGroupLabel aria-hidden="true" className={groupLabelClass}>
                        Ferramentas
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {TOOLS.map((item) => (
                            <Item
                                key={item.href}
                                item={item}
                                pathname={pathname}
                                onNavigate={closeDrawer}
                                disabledBadge={item.soon ? "em breve" : undefined}
                            />
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup role="navigation" aria-label="Sua conta" className="p-0">
                    <SidebarGroupLabel aria-hidden="true" className={groupLabelClass}>
                        Sua conta
                    </SidebarGroupLabel>
                    <SidebarMenu>{accountNav}</SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="gap-0 px-2.5 pt-[22px] pb-3.5">
                <SidebarMenu role="navigation" aria-label="Ajuda">
                    {INFO.map((item) => (
                        <Item key={item.href} item={item} pathname={pathname} onNavigate={closeDrawer} />
                    ))}
                    <ThemeItem />
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}

/** A link inside the drawer takes you to a new page: close the drawer with it. */
function useCloseDrawer() {
    const { setOpenMobile } = useSidebar()
    return () => setOpenMobile(false)
}

/**
 * The session-bound parts live in their own components, streamed into the
 * sidebar as slots: the Sidebar itself must hydrate together with its provider,
 * or on phones it would hydrate as the drawer against the desktop server HTML.
 */
export function SidebarAccount({ user }: { user: NavUser | undefined }) {
    const closeDrawer = useCloseDrawer()
    return isSignedIn(user) ? <SidebarUser user={user} /> : <SidebarGuest onNavigate={closeDrawer} />
}

/** Histórico: a link with an account (or while the session loads), "faça login" without one. */
export function AccountNav({ user, pending = false }: { user: NavUser | undefined; pending?: boolean }) {
    const pathname = usePathname()
    const closeDrawer = useCloseDrawer()
    const enabled = pending || isSignedIn(user)
    return ACCOUNT.map((item) => (
        <Item
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={closeDrawer}
            disabledBadge={enabled ? undefined : "faça login"}
        />
    ))
}

/**
 * One destination. With `disabledBadge` it is not out yet (or needs an account):
 * read as an unavailable link with its tag, out of the tab order, not clickable.
 */
function Item({
    item,
    pathname,
    onNavigate,
    disabledBadge,
}: {
    item: NavItem
    pathname: string
    onNavigate: () => void
    disabledBadge?: string
}) {
    const Icon = item.icon
    if (disabledBadge) {
        return (
            <SidebarMenuItem>
                <SidebarMenuButton render={<span role="link" aria-disabled="true" />} className={cn(itemClass, "pr-24")}>
                    <Icon aria-hidden="true" />
                    <span>
                        {item.label}
                        <span className="sr-only">, {disabledBadge}</span>
                    </span>
                </SidebarMenuButton>
                <SidebarMenuBadge
                    aria-hidden="true"
                    className="top-1/2 right-2 h-auto -translate-y-1/2 rounded-sm border peer-data-[size=default]/menu-button:top-1/2 px-1.5 py-px text-xs leading-[1.3] font-normal text-muted-foreground"
                >
                    {disabledBadge}
                </SidebarMenuBadge>
            </SidebarMenuItem>
        )
    }
    const active = isActive(item.href, pathname)
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                isActive={active}
                className={itemClass}
                render={<Link href={item.href} aria-current={active ? "page" : undefined} onClick={onNavigate} />}
            >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
            </SidebarMenuButton>
        </SidebarMenuItem>
    )
}

/**
 * The theme switch as a foot item. Label and icon follow the `.dark` class
 * next-themes sets before paint, so the server markup never mismatches.
 */
function ThemeItem() {
    const { resolvedTheme, setTheme } = useTheme()
    return (
        <SidebarMenuItem>
            <SidebarMenuButton className={itemClass} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
                <Moon aria-hidden="true" className="dark:hidden" />
                <Sun aria-hidden="true" className="hidden dark:block" />
                <span>
                    <span className="dark:hidden">Tema escuro</span>
                    <span className="hidden dark:inline">Tema claro</span>
                </span>
            </SidebarMenuButton>
        </SidebarMenuItem>
    )
}
