"use client";

import { Brain, Globe } from "lucide-react";
import { clsx } from "clsx";
import { ModelConfig } from "@/types";

interface ToolToggleProps {
  think: boolean;
  search: boolean;
  onThinkChange: (val: boolean) => void;
  onSearchChange: (val: boolean) => void;
  thinkEnabled: boolean;
  searchEnabled: boolean;
  allModels: ModelConfig[];
}

function suggestModels(
  models: ModelConfig[],
  feature: "think" | "search"
): string {
  const supporting = models.filter((m) => {
    if (!m.is_active) return false;
    return feature === "think" ? m.think_enabled : m.search_enabled;
  });
  if (supporting.length === 0) return "Tidak ada model yang mendukung fitur ini.";
  const names = supporting.slice(0, 3).map((m) => m.display_name).join(", ");
  return `Coba ganti ke: ${names}`;
}

export function ToolToggle({
  think,
  search,
  onThinkChange,
  onSearchChange,
  thinkEnabled,
  searchEnabled,
  allModels,
}: ToolToggleProps) {
  const thinkTooltip = thinkEnabled
    ? "Think mode"
    : `Model ini tidak mendukung Think Mode. ${suggestModels(allModels, "think")}`;

  const searchTooltip = searchEnabled
    ? "Web search"
    : `Model ini tidak mendukung Web Search. ${suggestModels(allModels, "search")}`;

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => thinkEnabled && onThinkChange(!think)}
        disabled={!thinkEnabled}
        className={clsx(
          "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-200",
          !thinkEnabled
            ? "text-[var(--muted)] opacity-40 cursor-not-allowed border border-transparent"
            : think
            ? "bg-brand-500/20 text-brand-500 border border-brand-500/30"
            : "text-[var(--muted)] hover:text-[var(--foreground)] border border-transparent hover:border-[var(--border)]"
        )}
        title={thinkTooltip}
      >
        <Brain className="w-3.5 h-3.5" />
        <span className="hidden xs:inline">Think</span>
      </button>

      <button
        onClick={() => searchEnabled && onSearchChange(!search)}
        disabled={!searchEnabled}
        className={clsx(
          "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-200",
          !searchEnabled
            ? "text-[var(--muted)] opacity-40 cursor-not-allowed border border-transparent"
            : search
            ? "bg-brand-500/20 text-brand-500 border border-brand-500/30"
            : "text-[var(--muted)] hover:text-[var(--foreground)] border border-transparent hover:border-[var(--border)]"
        )}
        title={searchTooltip}
      >
        <Globe className="w-3.5 h-3.5" />
        <span className="hidden xs:inline">Search</span>
      </button>
    </div>
  );
}