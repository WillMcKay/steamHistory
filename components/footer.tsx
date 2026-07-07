import Link from "next/link";
import { IconHeartFill24 } from 'nucleo-core-essential-fill-24';
export default function Footer() {
    return (
        <footer className="w-full py-4 text-sm text-slate-600">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <p className="flex items-center justify-center gap-1">made with <IconHeartFill24 className="text-red-500" size={16} /> by <Link href="https://wmckay.com" className=" hover:underline"> Will McKay</Link>
                </p>

                <nav className="flex items-center gap-4">
                    <Link href="/cookies" className="transition hover:text-slate-900">
                        Cookies
                    </Link>
                    <Link href="/privacy" className="transition hover:text-slate-900">
                        Privacy
                    </Link>
                </nav>

                <p>Not affiliated with Steam, Facepunch, or Battlemetrics.</p>
            </div>
        </footer>
    )
}
