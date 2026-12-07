import { redirect } from "next/navigation"

import { Entrance } from "@/components/motion/entrance"
import { getSession } from "@/lib/sessionServer"

/** AuthStage: the card centered between the rails, no side decoration. */
export default async function AuthLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    const session = await getSession()
    if (session.data !== null && !session.data?.user.isAnonymous) {
        redirect("/history")
    }
    return (
        <main className="mx-auto flex w-full max-w-app flex-1 justify-center md:border-x">
            <Entrance className="flex w-full max-w-[480px] items-center px-10 py-24 max-md:items-start max-md:px-4 max-md:py-8">
                {children}
            </Entrance>
        </main>
    )
}
