"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { History, LogOut, Menu, Moon, Plus, Sun } from "lucide-react"

import { authClient } from "@/lib/auth"
import { cn, touchTarget } from "@/lib/utils"
import { AUTH_PATHS, INFO_PAGES, isSignedIn, navPages, type NavUser } from "./nav-items"
import { NavLink } from "./nav-link"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Button, buttonVariants } from "./ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet"

// Only loaded on the client: the icon depends on the resolved theme, unknown on the server.
const ThemeSwitch = dynamic(() => import("./themeSwitch"), { ssr: false })

async function signOut() {
    await authClient.signOut()
    window.location.reload()
}

/** Header nav, hidden on the sign-in screens where the card is the whole page. */
export function HeaderNav({ user }: { user: NavUser | undefined }) {
    const path = usePathname()
    if (AUTH_PATHS.includes(path)) return null
    return (
        <nav aria-label="Principal" className="hidden gap-0.5 md:flex">
            {navPages(isSignedIn(user)).map(({ href, label }) => (
                <NavLink key={href} href={href}>
                    {label}
                </NavLink>
            ))}
        </nav>
    )
}

/**
 * Phones: the tools in a second header row, always in view (the desktop nav
 * is hidden there, and the signed-in header has no menu to reach them).
 */
export function MobileToolNav({ user }: { user: NavUser | undefined }) {
    const path = usePathname()
    if (AUTH_PATHS.includes(path)) return null
    return (
        <nav aria-label="Ferramentas" className="flex h-11 items-center gap-1 overflow-x-auto border-t px-2.5 md:hidden">
            {navPages(isSignedIn(user)).map(({ href, label }) => (
                <NavLink key={href} href={href} className="h-9 px-3">
                    {label}
                </NavLink>
            ))}
        </nav>
    )
}

export function HeaderActions({ user }: { user: NavUser | undefined }) {
    const path = usePathname()
    const signedIn = isSignedIn(user)

    if (signedIn) return <SignedInActions user={user!} showNew={path !== "/"} />

    // On the sign-in screens the button points to the other screen; on the code
    // and password screens there is nothing to switch to.
    const authAction =
        path === "/login"
            ? { href: "/register", label: "Criar conta" }
            : path === "/register"
              ? { href: "/login", label: "Entrar" }
              : AUTH_PATHS.includes(path)
                ? null
                : { href: "/login", label: "Entrar" }

    return (
        <div className="ml-auto flex items-center gap-2">
            <ThemeSwitch className="hidden md:inline-flex" />
            {authAction && (
                <Link
                    href={authAction.href}
                    // 32px button, 44px touch target (plan §9) via the pseudo-element.
                    className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className: touchTarget,
                    })}
                >
                    {authAction.label}
                </Link>
            )}
            {!AUTH_PATHS.includes(path) && <MobileMenu />}
        </div>
    )
}

function SignedInActions({ user, showNew }: { user: NavUser; showNew: boolean }) {
    const { resolvedTheme, setTheme } = useTheme()
    const dark = resolvedTheme === "dark"
    return (
        <div className="ml-auto flex items-center gap-2">
            <ThemeSwitch className="hidden md:inline-flex" />
            {showNew && (
                <Link href="/" className={buttonVariants({ size: "sm" })}>
                    <Plus />
                    Novo arquivo
                </Link>
            )}
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label="Abrir menu da conta"
                    className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
                >
                    <Avatar>
                        <AvatarImage src={user.image ?? undefined} alt="" />
                        <AvatarFallback className="font-medium text-foreground">
                            {user.name.substring(0, 1).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="flex flex-col gap-0.5">
                            <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
                            <span className="truncate">{user.email}</span>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem render={<Link href="/history" />}>
                        <History />
                        Histórico
                    </DropdownMenuItem>
                    <DropdownMenuItem className="md:hidden" onClick={() => setTheme(dark ? "light" : "dark")}>
                        {dark ? <Sun /> : <Moon />}
                        {dark ? "Tema claro" : "Tema escuro"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={signOut}>
                        <LogOut />
                        Sair
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

const sheetItem = buttonVariants({ variant: "ghost", size: "lg", className: "w-full justify-start" })

function MobileMenu() {
    const path = usePathname()
    const { resolvedTheme, setTheme } = useTheme()
    const dark = resolvedTheme === "dark"
    return (
        <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon-lg" aria-label="Abrir menu" className="md:hidden" />}>
                <Menu />
            </SheetTrigger>
            <SheetContent side="bottom" showCloseButton={false}>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <nav aria-label="Menu" className="flex flex-col gap-1">
                    {INFO_PAGES.map(({ href, label }) => (
                        <SheetClose
                            key={href}
                            nativeButton={false}
                            className={cn(sheetItem, path === href ? "text-foreground" : "font-normal text-muted-foreground")}
                            render={<Link href={href} aria-current={path === href ? "page" : undefined} />}
                        >
                            {label}
                        </SheetClose>
                    ))}
                    <Button variant="ghost" size="lg" className="w-full justify-start font-normal text-muted-foreground" onClick={() => setTheme(dark ? "light" : "dark")}>
                        {dark ? <Sun /> : <Moon />}
                        {dark ? "Tema claro" : "Tema escuro"}
                    </Button>
                </nav>
            </SheetContent>
        </Sheet>
    )
}
