"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

import { Button } from "./ui/button"

export default function ThemeSwitch({ className }: { className?: string }) {
    const { resolvedTheme, setTheme } = useTheme()
    const dark = resolvedTheme === "dark"
    return (
        <Button
            variant="ghost"
            size="icon-sm"
            className={className}
            aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
            onClick={() => setTheme(dark ? "light" : "dark")}
        >
            {dark ? <Sun /> : <Moon />}
        </Button>
    )
}
