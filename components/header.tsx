import { Logo } from "./logo";
import Link from "next/link";
import { HeaderActions } from "./headerActions";
import { getSession } from "@/lib/sessionServer";

export async function Header() {
    const session = await getSession()
    return (
        <header className="flex w-full py-4 px-5 sm:py-5 sm:px-9 items-center-safe justify-between">
            <Link href="/" aria-label="Proteu, início" className="flex items-center">
                <Logo />
            </Link>
            <HeaderActions user={session.data?.user} />
        </header>
    )
}