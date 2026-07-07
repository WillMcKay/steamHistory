import { ViewTransition } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function Line({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-zinc-200 dark:bg-zinc-800 ${className}`} />;
}

function HistoryCardSkeleton({ className }: { className: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <Line className="h-5 w-28" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Line className="h-4 w-3/4" />
        <Line className="h-4 w-2/3" />
        <Line className="h-4 w-1/2" />
      </CardContent>
    </Card>
  );
}

// Shown while a submitted player is being indexed from Steam on first view.
// Mirrors the detail-page layout so the slide-down/blur-rise handoff lines up.
export default function Loading() {
  return (
    <ViewTransition exit="slide-down">
      <main className="mx-auto px-6 py-12">
        <div className="mx-auto mb-6 flex max-w-4xl items-center justify-between">
          <Line className="h-4 w-14" />
          <Line className="h-9 w-24 rounded-4xl" />
        </div>
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-4">
            <Line className="size-24 rounded-md" />
            <div className="space-y-2">
              <Line className="h-7 w-44" />
              <Line className="h-4 w-40" />
              <Line className="h-4 w-28" />
              <Line className="h-4 w-64" />
            </div>
          </div>

          <HistoryCardSkeleton className="mt-10" />
          <HistoryCardSkeleton className="mt-8" />
        </div>
        <p className="pointer-events-none fixed inset-x-0 bottom-8 text-center text-sm text-zinc-500">
          Indexing player from Steam…
        </p>
      </main>
    </ViewTransition>
  );
}
