"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, ListMusic, LogOut, PlusCircle } from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/concerts/new", label: "Add Concert", icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", icon: ListMusic },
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
      <div className="navbar bg-base-100 shadow-sm px-4 lg:px-8">
        <div className="flex-1 flex flex-col items-start gap-0.5 py-2">
          <span className="text-lg font-bold tracking-tight">
            Concert Cost Tracker
          </span>
          <span className="text-xs opacity-70 hidden sm:block">
            Track shows, spending, and how much fun you had
          </span>
        </div>
        <div className="flex-none flex items-center gap-2 sm:gap-3">
          <ThemeSelector />
          <div className="hidden md:flex flex-col items-end text-xs">
            <span className="opacity-60">Signed in</span>
            <span className="font-medium max-w-[12rem] truncate">{email}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-1"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </div>

      <div className="px-4 lg:px-8 pt-4">
        <div role="tablist" className="tabs tabs-box bg-base-100 w-full sm:w-fit flex flex-wrap">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                role="tab"
                className={`tab gap-2 ${active ? "tab-active" : ""}`}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <main className="px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
