"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.317 4.369A19.79 19.79 0 0 0 15.885 3c-.214.38-.463.892-.636 1.296a18.27 18.27 0 0 0-5.498 0A12.6 12.6 0 0 0 9.11 3a19.7 19.7 0 0 0-4.432 1.369C1.86 8.59 1.094 12.7 1.476 16.756A19.9 19.9 0 0 0 7.55 19.82a14.6 14.6 0 0 0 1.3-2.114 12.9 12.9 0 0 1-2.048-.986c.172-.127.34-.26.502-.395a14.2 14.2 0 0 0 12.092 0c.164.14.332.273.502.395-.654.388-1.34.72-2.05.987a14.4 14.4 0 0 0 1.3 2.113 19.8 19.8 0 0 0 6.073-3.064c.448-4.7-.766-8.775-3.205-12.387ZM8.02 14.331c-1.183 0-2.156-1.085-2.156-2.42 0-1.333.95-2.42 2.156-2.42 1.21 0 2.18 1.095 2.156 2.42 0 1.335-.95 2.42-2.156 2.42Zm7.96 0c-1.183 0-2.156-1.085-2.156-2.42 0-1.333.95-2.42 2.156-2.42 1.21 0 2.18 1.095 2.157 2.42 0 1.335-.946 2.42-2.157 2.42Z" />
    </svg>
  );
}

export function DiscordConnection({ connected }: { connected: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [linking, setLinking] = useState(false);

  function connect() {
    setLinking(true);
    start(async () => {
      const { data, error } = await authClient.linkSocial({
        provider: "discord",
        callbackURL: "/settings",
      });
      if (error) {
        setLinking(false);
        toast.error(error.message || "Could not start Discord connection");
        return;
      }
      if (data?.url) window.location.href = data.url;
    });
  }

  function disconnect() {
    start(async () => {
      const { error } = await authClient.unlinkAccount({ providerId: "discord" });
      if (error) {
        toast.error(error.message || "Could not disconnect Discord");
        return;
      }
      toast.success("Discord disconnected");
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-between rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <DiscordIcon className="size-5 text-[#5865F2]" />
        <div>
          <div className="text-sm font-medium">Discord</div>
          <div className="text-sm text-muted-foreground">
            {connected ? "Connected" : "Not connected"}
          </div>
        </div>
      </div>
      {connected ? (
        <Button variant="outline" size="sm" disabled={pending} onClick={disconnect}>
          {pending ? "Disconnecting…" : "Disconnect"}
        </Button>
      ) : (
        <Button size="sm" disabled={linking} onClick={connect}>
          {linking ? "Redirecting…" : "Connect"}
        </Button>
      )}
    </div>
  );
}
