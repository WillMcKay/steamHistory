"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { TagChip } from "@/components/tag-chip";
import { TAG_COLORS } from "@/lib/tags";
import {
  reindexPlayer,
  deletePlayer,
  addPlayerTag,
  removePlayerTag,
} from "./actions";

type Tag = { id: string; name: string; color: string };

type Props = {
  steamId: string;
  name: string;
  tags: Tag[];
  allTagNames: string[];
};

export function PlayerRowActions({ steamId, name, tags, allTagNames }: Props) {
  const [pending, start] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [color, setColor] = useState<string>(TAG_COLORS[0]);

  function run(fn: () => Promise<void>, ok: string, close?: () => void) {
    start(async () => {
      try {
        await fn();
        toast.success(ok);
        close?.();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Action failed");
      }
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" disabled={pending}>
            Actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => run(() => reindexPlayer(steamId), "Re-indexed")}>
            Re-index
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setTagsOpen(true)}>Tags</DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleteOpen(true)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={tagsOpen} onOpenChange={setTagsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tags — {name}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-wrap gap-2">
            {tags.length === 0 && (
              <span className="text-sm text-muted-foreground">No tags yet.</span>
            )}
            {tags.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={pending}
                onClick={() => run(() => removePlayerTag(steamId, t.id), "Tag removed")}
                title="Remove tag"
              >
                <TagChip name={`${t.name} ✕`} color={t.color} />
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-end gap-2">
            <label className="flex flex-1 flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Tag name</span>
              <Input
                list="all-tag-names"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="cheater, youtuber, a name…"
              />
              <datalist id="all-tag-names">
                {allTagNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Color</span>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 rounded-md border bg-transparent px-2 text-sm"
              >
                {TAG_COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <DialogFooter>
            <Button
              disabled={pending || !newTag.trim()}
              onClick={() =>
                run(
                  async () => {
                    await addPlayerTag(steamId, newTag, color);
                    setNewTag("");
                  },
                  "Tag added",
                )
              }
            >
              Add tag
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Removes the player and all history, votes, views, and tags. Cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                run(() => deletePlayer(steamId), "Player deleted", () => setDeleteOpen(false));
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
