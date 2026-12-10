import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthHeader } from "@/components/auth/auth-header"
import { getSession } from "@/lib/sessionServer"

// Sign-in/up and password screens have no search value: keep them out of the index.
export const metadata: Metadata = { robots: { index: false, follow: true } }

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
        <>
            <AuthHeader />
            <main className="mx-auto flex w-full max-w-app flex-1 justify-center md:border-x">
                <div className="flex w-full max-w-[480px] items-center px-10 py-24 max-md:items-start max-md:px-4 max-md:py-8">
                    {children}
                </div>
            </main>
        </>
    )
}
