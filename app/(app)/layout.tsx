import { AppShell } from "@/components/app-shell/app-shell"

/** The app's screens (tools, history, help): inside the sidebar shell. Sign-in screens live in (auth). */
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return <AppShell>{children}</AppShell>
}
