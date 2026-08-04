"use client";

import { Music2 } from "lucide-react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

export function EmptyState({
  title = "No concerts yet",
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  showAddButton = true,
}: {
  title?: string;
  message?: string;
  showAddButton?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="app-card">
      <div className="card-body items-center text-center gap-4 py-14">
        <motion.div
          className="rounded-full bg-primary/15 p-4"
          animate={reduce ? undefined : { y: [0, -4, 0] }}
          transition={
            reduce
              ? undefined
              : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Music2 className="size-10 text-primary" />
        </motion.div>
        <div className="space-y-2 max-w-md">
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="text-base-content/70 text-sm sm:text-base">{message}</p>
        </div>
        {showAddButton && (
          <Link href="/concerts/new" className="btn btn-primary">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
