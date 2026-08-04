"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export function ConcertDetailActions({
  concertId,
  concertName,
}: {
  concertId: string;
  concertName: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("concerts")
      .delete()
      .eq("id", concertId);

    if (error) {
      toast.error("Couldn’t delete concert", {
        description: "Something went wrong. Try again.",
      });
      setDeleting(false);
      return;
    }

    toast.success("Concert deleted");
    setConfirmOpen(false);
    router.push("/concerts");
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 pt-1 border-t border-base-300/40">
        <Link
          href={`/concerts/${concertId}/edit`}
          className="btn btn-primary btn-sm gap-1.5"
        >
          <Pencil className="size-3.5" />
          Edit
        </Link>
        <button
          type="button"
          className="btn btn-sm btn-ghost text-error gap-1.5"
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 className="size-3.5" />
          Delete
        </button>
      </div>

      {confirmOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box border border-base-300/40">
            <h3 className="font-bold text-lg">Delete this concert?</h3>
            <p className="py-3 text-sm opacity-80">
              “{concertName}” will be removed permanently. This can’t be undone.
            </p>
            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={deleting}
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-error"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting && (
                  <span className="loading loading-spinner loading-sm" />
                )}
                {deleting ? "Deleting…" : "Yes, delete"}
              </button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button
              type="submit"
              aria-label="Close"
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                if (!deleting) setConfirmOpen(false);
              }}
            >
              close
            </button>
          </form>
        </dialog>
      )}
    </>
  );
}
