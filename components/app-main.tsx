import { cn } from "@/lib/utils"

/**
 * The page container, centered in the app shell's card (full width on phones).
 * A size container: pages split into columns by the width they get (@4xl), not
 * the screen's, since the sidebar takes 256px of it on desktop.
 */
export function AppMain({ className, ...props }: React.ComponentProps<"main">) {
    return <main className={cn("@container mx-auto w-full max-w-app flex-1", className)} {...props} />
}
