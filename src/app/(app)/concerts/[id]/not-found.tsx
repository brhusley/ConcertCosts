import Link from "next/link";

export default function ConcertNotFound() {
  return (
    <div className="app-card max-w-lg mx-auto mt-8">
      <div className="card-body items-center text-center gap-3">
        <h1 className="text-xl font-bold">Concert not found</h1>
        <p className="text-sm opacity-70">
          This show may have been deleted, or you don’t have access to it.
        </p>
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          <Link href="/dashboard" className="btn btn-primary btn-sm">
            Dashboard
          </Link>
          <Link href="/concerts" className="btn btn-ghost btn-sm">
            My Concerts
          </Link>
        </div>
      </div>
    </div>
  );
}
