"use client";

import { ExternalLink } from "lucide-react";

interface SearchResult {
  title: string;
  url: string;
  description?: string;
}

export default function SourceCards({ results }: { results: SearchResult[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-3 mb-1">
      {results.slice(0, 5).map((r, i) => {
        let hostname = "";
        try {
          hostname = new URL(r.url).hostname.replace("www.", "");
        } catch {}

        return (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)] transition-colors text-xs text-[var(--foreground)] max-w-[180px]"
          >
            <img
              src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=16`}
              alt=""
              className="w-3.5 h-3.5 rounded-full shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <span className="truncate">{hostname}</span>
            <ExternalLink className="w-2.5 h-2.5 shrink-0 text-[var(--muted)]" />
          </a>
        );
      })}
    </div>
  );
}