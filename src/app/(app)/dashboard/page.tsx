import { DashboardView } from "@/components/DashboardView";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function DashboardPage() {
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

  return <DashboardView concerts={(data ?? []) as Concert[]} />;
}
