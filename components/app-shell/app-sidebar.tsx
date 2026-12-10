"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Moon, Sun, type LucideProps } from "lucide-react"

import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"
import { ACCOUNT, INFO, isActive, isSignedIn, TOOLS, type NavUser } from "./nav-model"
import { SidebarGroupLabel, SidebarItem } from "./sidebar-item"
import { SidebarGuest } from "./sidebar-guest"
import { SidebarUser } from "./sidebar-user"

type AppSidebarProps = {
    user: NavUser | undefined
    /** The session is still loading: the account block stays out and Histórico is a plain link. */
    pending?: boolean
    /** Next to the logo: the drawer puts its close button here. */
    logoAction?: React.ReactNode
    id?: string
    className?: string
}

/** S4 inset sidebar: logo, account, Ferramentas, Sua conta and, at the foot, help and theme. */
export function AppSidebar({ user, pending = false, logoAction, id, className }: AppSidebarProps) {
    const pathname = usePathname()
    const signedIn = isSignedIn(user)

    return (
        <aside id={id} className={cn("flex min-h-0 flex-col overflow-y-auto bg-muted p-2.5 pb-3.5 text-foreground", className)}>
            <div className="flex h-11 shrink-0 items-center justify-between px-2.5">
                <Link
                    href="/"
                    aria-label="Proteu, início"
                    className="flex items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
                >
                    <Logo size="sm" />
                </Link>
                {logoAction}
            </div>

            {!pending && <div className="mt-1">{signedIn ? <SidebarUser user={user} /> : <SidebarGuest />}</div>}

            <nav aria-label="Ferramentas" className="mt-[22px] flex flex-col gap-0.5">
                <SidebarGroupLabel>Ferramentas</SidebarGroupLabel>
                {TOOLS.map((item) =>
                    item.soon ? (
                        <SidebarItem key={item.href} icon={item.icon} label={item.label} badge="em breve" disabled />
                    ) : (
                        <SidebarItem
                            key={item.href}
                            href={item.href}
                            icon={item.icon}
                            label={item.label}
                            active={isActive(item.href, pathname)}
                        />
                    )
                )}
            </nav>

            <nav aria-label="Sua conta" className="mt-[22px] flex flex-col gap-0.5">
                <SidebarGroupLabel>Sua conta</SidebarGroupLabel>
                {ACCOUNT.map((item) =>
                    signedIn || pending ? (
                        <SidebarItem
                            key={item.href}
                            href={item.href}
                            icon={item.icon}
                            label={item.label}
                            active={isActive(item.href, pathname)}
                        />
                    ) : (
                        <SidebarItem key={item.href} icon={item.icon} label={item.label} badge="faça login" disabled />
                    )
                )}
            </nav>

            <nav aria-label="Ajuda" className="mt-auto flex flex-col gap-0.5 pt-[22px]">
                {INFO.map((item) => (
                    <SidebarItem
                        key={item.href}
                        href={item.href}
                        icon={item.icon}
                        label={item.label}
                        active={isActive(item.href, pathname)}
                    />
                ))}
                <ThemeItem />
            </nav>
        </aside>
    )
}

/**
 * The theme switch as a foot item. Label and icon follow the `.dark` class
 * next-themes sets before paint, so the server markup never mismatches.
 */
function ThemeItem() {
    const { resolvedTheme, setTheme } = useTheme()
    return (
        <SidebarItem
            icon={ThemeIcon}
            label={
                <>
                    <span className="dark:hidden">Tema escuro</span>
                    <span className="hidden dark:inline">Tema claro</span>
                </>
            }
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        />
    )
}

function ThemeIcon(props: LucideProps) {
    return (
        <>
            <Moon {...props} className={cn(props.className, "dark:hidden")} />
            <Sun {...props} className={cn(props.className, "hidden dark:block")} />
        </>
    )
}
