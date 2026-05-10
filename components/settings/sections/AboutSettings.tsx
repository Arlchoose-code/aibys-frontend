"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

export function AboutSettings() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="text-xs font-semibold text-[var(--foreground)] mb-3">Legal</h4>
        <div className="flex flex-col gap-2">
          <Link
            href="/terms"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <span className="text-xs text-[var(--foreground)]">Terms of Use</span>
            <ExternalLink className="w-3 h-3 text-[var(--muted)]" />
          </Link>
          <Link
            href="/privacy"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <span className="text-xs text-[var(--foreground)]">Privacy Policy</span>
            <ExternalLink className="w-3 h-3 text-[var(--muted)]" />
          </Link>
        </div>
      </div>

      <div className="border-t border-[var(--border)] pt-4">
        <p className="text-[10px] text-[var(--muted)]">
          Aibys AI · v1.0.0
        </p>
      </div>
    </div>
  );
}
