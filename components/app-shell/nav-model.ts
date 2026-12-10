import type { User } from "better-auth"
import {
    ArrowLeftRight,
    CircleQuestionMark,
    Film,
    History,
    Scaling,
    Scissors,
    Shrink,
    type LucideIcon,
} from "lucide-react"

export type NavUser = User & { isAnonymous: boolean | undefined | null }

/** An anonymous session (created on first upload) counts as no account. */
export function isSignedIn(user: NavUser | null | undefined): user is NavUser {
    return Boolean(user && !user.isAnonymous)
}

export type NavItem = {
    href: string
    label: string
    icon: LucideIcon
    /** Not out yet: dimmed, not clickable, tagged "em breve". */
    soon?: boolean
}

/** Sidebar group "Ferramentas". */
export const TOOLS: NavItem[] = [
    { href: "/", label: "Comprimir", icon: Shrink },
    { href: "/converter", label: "Converter", icon: ArrowLeftRight },
    { href: "/recortar", label: "Recortar", icon: Scissors, soon: true },
    { href: "/redimensionar", label: "Redimensionar", icon: Scaling, soon: true },
]

/** Sidebar group "Sua conta". Disabled ("faça login") without an account. */
export const ACCOUNT: NavItem[] = [{ href: "/history", label: "Histórico", icon: History }]

/** Sidebar foot. */
export const INFO: NavItem[] = [
    { href: "/help", label: "Como funciona", icon: CircleQuestionMark },
    { href: "/formats", label: "Formatos aceitos", icon: Film },
]

/** Screens of the sign-in flow: no sidebar there, only a bar with the logo. */
export const AUTH_PATHS = ["/login", "/register", "/verify", "/forgot-password", "/reset-password"]

/** Cookie that keeps the desktop sidebar collapsed ("closed") across loads, read on the server. */
export const SIDEBAR_COOKIE = "sidebar"

/** "/" is exact; other sections own their sub-pages (/converter/mov-para-mp4 is Converter). */
export function isActive(href: string, pathname: string) {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
}

/** The AppTopbar title: the label of the item that owns the page. */
export function pageTitle(pathname: string) {
    const item = [...TOOLS, ...ACCOUNT, ...INFO].find((i) => !i.soon && isActive(i.href, pathname))
    return item?.label ?? ""
}
