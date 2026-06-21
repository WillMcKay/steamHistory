"use client";

import Link from "next/link";
import { UserButton } from "./user/user-button";

export default function Navbar() {

    return (
        <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                {/* Logo */}
                <Link
                    href="/"
                    className="text-xl font-bold tracking-tight"
                >
                    VaporBooster
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden items-center gap-8 md:flex">
                    <Link
                        href="/features"
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        Features
                    </Link>

                    <Link
                        href="/pricing"
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        Pricing
                    </Link>

                    <Link
                        href="/docs"
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        Docs
                    </Link>

                    <Link
                        href="/contact"
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        Contact
                    </Link>
                </nav>


                <div className="hidden items-center gap-3 md:flex">
                    <UserButton />
                </div>


            </div>
        </header>
    );
}