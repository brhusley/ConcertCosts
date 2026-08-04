"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ListMusic,
  LogOut,
  MoreVertical,
  PlusCircle,
} from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { href: "/concerts/new", label: "Add Concert", short: "Add", icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", short: "Shows", icon: ListMusic },
];

export function AppShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-base-200">
      <header className="navbar sticky top-0 z-40 bg-base-100/80 backdrop-blur-md border-b border-base-300/40 px-4 lg:px-8 shadow-sm">
        <div className="flex-1 flex flex-col items-start gap-0.5 py-2 min-w-0">
          <span className="text-lg font-bold tracking-tight truncate">
            Concert Cost Tracker
          </span>
          <span className="text-xs opacity-70 hidden sm:block">
            Track shows, spending, and how much fun you had
          </span>
        </div>

        <div className="flex-none flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <ThemeSelector />
          </div>
          <div className="hidden md:flex flex-col items-end text-xs min-w-0">
            <span className="opacity-60">Signed in</span>
            <span className="font-medium max-w-[12rem] truncate">{email}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-1 hidden sm:inline-flex"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Log out</span>
          </button>

          {/* Phone: theme + logout in dropdown */}
          <div className="dropdown dropdown-end sm:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-sm btn-square"
              aria-label="More options"
            >
              <MoreVertical className="size-4" />
            </div>
            <div
              tabIndex={0}
              className="dropdown-content z-50 mt-2 w-56 rounded-box border border-base-300/40 bg-base-100 p-3 shadow-lg space-y-3"
            >
              <p className="text-xs opacity-60 truncate px-1">{email}</p>
              <ThemeSelector className="w-full" />
              <button
                type="button"
                className="btn btn-ghost btn-sm w-full justify-start gap-2"
                onClick={handleLogout}
              >
                <LogOut className="size-4" />
                Log out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop / tablet tabs */}
      <div className="hidden sm:block px-4 lg:px-8 pt-4">
        <div
          role="tablist"
          className="tabs tabs-box bg-base-100 w-full sm:w-fit flex flex-wrap border border-base-300/40"
        >
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                role="tab"
                className={`tab gap-2 transition-colors ${active ? "tab-active" : ""}`}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <main className="px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full pb-24 sm:pb-8">
        {children}
      </main>

      {/* Phone bottom nav */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-base-300/40 bg-base-100/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        aria-label="Primary"
      >
        <ul className="grid grid-cols-3">
          {NAV.map(({ href, short, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex flex-col items-center gap-1 py-2.5 text-xs transition-colors ${
                    active
                      ? "text-primary font-semibold"
                      : "text-base-content/60"
                  }`}
                >
                  <Icon className={`size-5 ${active ? "scale-110" : ""} transition-transform`} />
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
