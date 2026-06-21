import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { steamOpenID } from "better-auth-steam";
import { prisma } from "./prisma";

// better-auth-steam@0.1.0 targets an older $ERROR_CODES type than better-auth
// 1.6.x expects. Runtime is unaffected; cast to satisfy the current type.
const steam = steamOpenID({ apiKey: process.env.STEAM_KEY! }) as unknown as BetterAuthPlugin;

const discordConfigured =
  !!process.env.DISCORD_CLIENT_ID && !!process.env.DISCORD_CLIENT_SECRET;

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["discord"],
      allowDifferentEmails: true,
    },
  },
  socialProviders: discordConfigured
    ? {
      discord: {
        clientId: process.env.DISCORD_CLIENT_ID!,
        clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      },
    }
    : {},
  plugins: [
    steam,
    admin({
      adminUserIds: (process.env.ADMIN_USER_IDS ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }),
    // nextCookies() must be last so Set-Cookie headers propagate from Server Actions.
    nextCookies(),
  ],
});
