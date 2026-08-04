import Link from "next/link";
import { notFound } from "next/navigation";
import { ConcertForm } from "@/components/ConcertForm";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditConcertPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  return (
    <div className="page-section">
      <div className="text-sm">
        <Link href="/concerts" className="link link-hover opacity-70">
          ← Back to My Concerts
        </Link>
      </div>
      <ConcertForm mode="edit" concert={data as Concert} />
    </div>
  );
}
