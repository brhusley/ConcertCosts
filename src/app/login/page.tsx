"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Music2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { ThemeSelector } from "@/components/ThemeSelector";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) {
        setError(signUpError.message || "Something went wrong. Try again.");
        setLoading(false);
        return;
      }
      toast.success("Account created!", {
        description:
          "If email confirmation is on, check your inbox. Otherwise you can log in now.",
      });
      setMode("login");
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message || "Something went wrong. Try again.");
      setLoading(false);
      return;
    }

    toast.success("Welcome back!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-secondary/30 to-accent/40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-base-300/80" />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, currentColor 1px, transparent 1px), radial-gradient(circle at 80% 70%, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="flex justify-end p-4">
          <ThemeSelector />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <div className="w-full max-w-md">
            <motion.div
              className="text-center mb-8"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center justify-center rounded-full bg-base-100/80 p-4 mb-4 shadow-lg">
                <Music2 className="size-10 text-primary" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
                Concert Cost Tracker
              </h1>
              <p className="mt-3 text-base sm:text-lg opacity-80 max-w-sm mx-auto">
                Remember every show — what you spent, how far you went, and how
                much fun you had.
              </p>
            </motion.div>

            <motion.div
              className="card bg-base-100/95 shadow-2xl backdrop-blur border border-base-300/30"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: reduce ? 0 : 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="card-body gap-5">
                <div role="tablist" className="tabs tabs-box grid grid-cols-2">
                  <button
                    type="button"
                    role="tab"
                    className={`tab ${mode === "login" ? "tab-active" : ""}`}
                    onClick={() => {
                      setMode("login");
                      setError(null);
                    }}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className={`tab ${mode === "signup" ? "tab-active" : ""}`}
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                    }}
                  >
                    Sign up
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Phone: stacked labels; laptop: aligned side labels */}
                  <div className="flex flex-col gap-1.5 sm:grid sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-3">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium sm:text-right"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      className="input input-bordered w-full"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:grid sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-3">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium sm:text-right"
                    >
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      className="input input-bordered w-full"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                    />
                  </div>

                  {error && (
                    <div role="alert" className="alert alert-error text-sm">
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={loading}
                  >
                    {loading && (
                      <span className="loading loading-spinner loading-sm" />
                    )}
                    {loading
                      ? "Please wait…"
                      : mode === "login"
                        ? "Log in"
                        : "Create account"}
                  </button>
                </form>

                <p className="text-xs text-center opacity-60">
                  Your concerts stay private — only you can see them.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
