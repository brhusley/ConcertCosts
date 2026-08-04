import { Music2 } from "lucide-react";
import Link from "next/link";

export function EmptyState({
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  showAddButton = true,
}: {
  message?: string;
  showAddButton?: boolean;
}) {
  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body items-center text-center gap-4 py-12">
        <div className="rounded-full bg-primary/15 p-4">
          <Music2 className="size-10 text-primary" />
        </div>
        <p className="max-w-md text-base-content/80">{message}</p>
        {showAddButton && (
          <Link href="/concerts/new" className="btn btn-primary">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
