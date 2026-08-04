"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, MapPin, Save, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate, type Concert } from "@/lib/concerts";
import { FadeItem } from "@/components/motion";

const BUCKET = "concert-memories";
const MAX_BYTES = 5 * 1024 * 1024;

export function MemoryEditorCard({ concert }: { concert: Concert }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [notes, setNotes] = useState(concert.notes ?? "");
  const [photoUrl, setPhotoUrl] = useState(concert.photo_url);
  const [preview, setPreview] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);
  const [uploading, setUploading] = useState(false);

  const location = `${concert.venue} · ${concert.city}, ${concert.state}`;
  const displayPhoto = preview || photoUrl;

  async function saveNotes() {
    setSavingNotes(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("concerts")
      .update({ notes: notes.trim() || null })
      .eq("id", concert.id);

    if (error) {
      toast.error("Couldn’t save notes", {
        description: "Something went wrong. Try again.",
      });
      setSavingNotes(false);
      return;
    }

    toast.success("Memory notes saved");
    setSavingNotes(false);
    router.refresh();
  }

  async function handleFileChange(file: File | null) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Photo must be 5 MB or smaller");
      return;
    }

    setUploading(true);
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      toast.error("You need to be logged in to upload photos");
      setUploading(false);
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${concert.id}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      toast.error("Couldn’t upload photo", {
        description: uploadError.message || "Try a smaller JPG or PNG.",
      });
      setPreview(null);
      setUploading(false);
      return;
    }

    const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
    const publicUrl = publicData.publicUrl;

    const { error: updateError } = await supabase
      .from("concerts")
      .update({ photo_url: publicUrl })
      .eq("id", concert.id);

    if (updateError) {
      toast.error("Photo uploaded, but couldn’t link it to the concert");
      setUploading(false);
      return;
    }

    setPhotoUrl(publicUrl);
    setPreview(null);
    URL.revokeObjectURL(localPreview);
    toast.success("Photo added to this memory");
    setUploading(false);
    router.refresh();
  }

  return (
    <FadeItem>
      <article className="app-card">
        <div className="card-body gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/concerts/${concert.id}`}
                className="font-semibold text-lg tracking-tight hover:text-primary transition-colors"
              >
                {concert.concert_name}
              </Link>
              <p className="text-sm opacity-70">{concert.artist}</p>
              <p className="text-sm opacity-70 inline-flex items-center gap-1.5 mt-1">
                <MapPin className="size-3.5 shrink-0" />
                {location}
              </p>
              <p className="text-xs opacity-50 mt-1">
                {formatDate(concert.concert_date)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[14rem_1fr] gap-4">
            <div className="space-y-2">
              <div className="aspect-[4/3] rounded-box overflow-hidden border border-base-300/40 bg-base-200 relative">
                {displayPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={displayPhoto}
                    alt={`${concert.concert_name} memory`}
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-base-content/40">
                    <Camera className="size-8" />
                    <span className="text-xs">No photo yet</span>
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-base-300/60 flex items-center justify-center">
                    <span className="loading loading-spinner loading-md text-primary" />
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e.target.files?.[0] ?? null)
                }
              />
              <button
                type="button"
                className="btn btn-sm btn-outline w-full gap-1.5"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="size-3.5" />
                {displayPhoto ? "Replace photo" : "Upload photo"}
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor={`notes-${concert.id}`}>
                Memory notes
              </label>
              <textarea
                id={`notes-${concert.id}`}
                className="textarea textarea-bordered w-full min-h-32 flex-1"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What do you remember? Favorite song, who you went with, how it felt…"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn btn-primary btn-sm gap-1.5"
                  disabled={savingNotes}
                  onClick={saveNotes}
                >
                  {savingNotes ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  Save notes
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </FadeItem>
  );
}
