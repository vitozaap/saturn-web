import { cn } from "@/lib/utils"

/** The page container with the thin vertical rails that frame the content on desktop. */
export function AppMain({ className, ...props }: React.ComponentProps<"main">) {
    return <main className={cn("mx-auto w-full max-w-app flex-1 md:border-x", className)} {...props} />
}
