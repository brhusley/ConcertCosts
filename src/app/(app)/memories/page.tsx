import Link from "next/link";
import { MemoryEditorCard } from "@/components/MemoryEditorCard";
import { EmptyState } from "@/components/EmptyState";
import { PageEnter, StaggerChildren } from "@/components/motion";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function UploadMemoriesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>Could not load concerts. Something went wrong. Try again.</span>
      </div>
    );
  }

  const concerts = (data ?? []) as Concert[];

  return (
    <PageEnter className="page-section">
      <div>
        <p className="text-sm mb-2">
          <Link href="/dashboard" className="link link-hover opacity-70">
            ← Back to Dashboard
          </Link>
        </p>
        <h1 className="page-title">Upload Memories</h1>
        <p className="page-subtitle">
          Add a photo and diary notes for each show you’ve attended.
        </p>
      </div>

      {concerts.length === 0 ? (
        <EmptyState message="No concerts yet. Add a concert first, then come back to attach memories." />
      ) : (
        <StaggerChildren className="grid grid-cols-1 gap-4">
          {concerts.map((concert) => (
            <MemoryEditorCard key={concert.id} concert={concert} />
          ))}
        </StaggerChildren>
      )}
    </PageEnter>
  );
}
