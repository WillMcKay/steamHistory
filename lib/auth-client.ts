import { createAuthClient } from "better-auth/react";
import type { BetterAuthClientPlugin } from "better-auth/client";
import { adminClient } from "better-auth/client/plugins";
import { steamOpenIDClient } from "better-auth-steam/client";

const steamClient = steamOpenIDClient() as unknown as BetterAuthClientPlugin;

export const authClient = createAuthClient({
    plugins: [steamClient, adminClient()],
});

export const { signOut, useSession } = authClient;

export function signInWithSteam(callbackURL = "/settings") {
    window.location.href = `/api/auth/steam/login?callbackURL=${encodeURIComponent(
        callbackURL,
    )}`;
}
