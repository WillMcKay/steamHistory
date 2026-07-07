"use client";

import Link from "next/link";
import { UserButton } from "./user/user-button";
import { PlayerSearch } from "./search-player";

export default function Navbar() {

    return (
        <header
            className="sticky top-0 z-50 mb-4 md:mb-[42px] backdrop-blur"
            style={{ viewTransitionName: "site-header" }}
        >
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
                <div className="flex items-center gap-8">
                    <Link
                        href="/"
                        className="text-xl font-bold tracking-tight"
                    >
                        rusthistory
                    </Link>

                    <nav className="hidden items-center gap-8 md:flex">
                        <Link
                            href="/players"
                            className="text-sm text-muted-foreground transition hover:text-foreground"
                        >
                            Players
                        </Link>
                    </nav>
                </div>

                <div className="hidden items-center gap-3 md:flex">
                    <div className="w-96">
                        <PlayerSearch />
                    </div>
                    <UserButton />
                </div>
            </div>
        </header>
    );
}