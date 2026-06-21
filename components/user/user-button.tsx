"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    IconCircleLogoutOutline24,
    IconGearOutline24,
    IconUserOutline24,
} from "nucleo-core-outline-24";

import { signOut, useSession, signInWithSteam } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserButton() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    if (isPending) {
        return <div className="size-9 animate-pulse rounded-full bg-muted" />;
    }

    if (!session) {
        return (
            <Button onClick={() => signInWithSteam()}>Login with Steam</Button>
        );
    }

    // auth-client casts the steam plugin, which erases session inference here.
    const { name, image, steamId } = (
        session as {
            user: { name: string; image?: string | null; steamId?: string | null };
        }
    ).user;
    const initials = name?.trim().charAt(0).toUpperCase() || "?";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="size-9">
                    {image ? <AvatarImage src={image} alt={name} /> : null}
                    <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-lg border">
                <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={`/${steamId}`}>
                        <IconUserOutline24 />
                        Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/settings">
                        <IconGearOutline24 />
                        Settings
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    variant="destructive"
                    onSelect={() =>
                        signOut({
                            fetchOptions: { onSuccess: () => router.refresh() },
                        })
                    }
                >
                    <IconCircleLogoutOutline24 />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
