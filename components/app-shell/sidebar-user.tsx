"use client"

import { Ellipsis, LogOut } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth"
import { touchTarget } from "@/lib/utils"
import type { NavUser } from "./nav-model"

async function signOut() {
    await authClient.signOut()
    window.location.reload()
}

/** The signed-in account at the top of the sidebar; the three dots open the account menu. */
export function SidebarUser({ user }: { user: NavUser }) {
    return (
        <div className="flex items-center gap-2.5 rounded-md bg-background p-2 shadow-[0_0_0_1px_var(--color-border)]">
            <Avatar className="size-7">
                <AvatarImage src={user.image ?? undefined} alt="" />
                <AvatarFallback className="text-xs font-medium text-foreground">
                    {user.name.substring(0, 1).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-sm leading-[1.2] font-medium">{user.name}</span>
                <span className="truncate text-xs leading-[1.2] text-muted-foreground">{user.email}</span>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label="Abrir menu da conta"
                    className={`${touchTarget} inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none transition-[color,background-color] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/45 data-popup-open:bg-muted data-popup-open:text-foreground [&_svg]:size-4`}
                >
                    <Ellipsis aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" sideOffset={14} alignOffset={-8} className="w-auto min-w-48">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="flex flex-col gap-0.5">
                            <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
                            <span className="truncate">{user.email}</span>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={signOut}>
                        <LogOut />
                        Sair da conta
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
