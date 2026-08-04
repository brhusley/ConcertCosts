import Link from "next/link";

export default function ConcertNotFound() {
  return (
    <div className="app-card max-w-lg mx-auto mt-8">
      <div className="card-body items-center text-center gap-3">
        <h1 className="text-xl font-bold">Concert not found</h1>
        <p className="text-sm opacity-70">
          This show may have been deleted, or you don’t have access to it.
        </p>
        <Link href="/concerts" className="btn btn-primary btn-sm mt-2">
          Back to My Concerts
        </Link>
      </div>
    </div>
  );
}
