import type { User } from "better-auth"

export type NavUser = User & { isAnonymous: boolean | undefined | null }

export function isSignedIn(user: NavUser | undefined) {
    return Boolean(user && !user.isAnonymous)
}

/** Header nav. "Histórico" only exists for a signed-in account. */
export function navPages(signedIn: boolean) {
    return [
        { href: "/", label: "Comprimir" },
        { href: "/converter", label: "Converter" },
        ...(signedIn ? [{ href: "/history", label: "Histórico" }] : []),
    ]
}

/** Secondary pages, linked from the footer and the mobile menu. */
export const INFO_PAGES = [
    { href: "/help", label: "Como funciona" },
    { href: "/formats", label: "Formatos" },
]

/** Screens of the sign-in flow: the header drops its nav there. */
export const AUTH_PATHS = ["/login", "/register", "/verify", "/forgot-password", "/reset-password"]
