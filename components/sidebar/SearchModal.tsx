"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, MessageSquare, Plus, Loader2 } from "lucide-react";
import { clsx } from "clsx";
import { ChatSession } from "@/types";
import { sessionsApi } from "@/lib/api";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (sessionId: string) => void;
  onNewChat: () => void;
  sessions: ChatSession[]; // local list for instant results
}

function groupByDate(sessions: ChatSession[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const groups: { label: string; items: ChatSession[] }[] = [];
  const buckets: Record<string, ChatSession[]> = {
    Today: [],
    Yesterday: [],
    "Previous 30 Days": [],
  };
  const monthBuckets: Record<string, ChatSession[]> = {};

  for (const s of sessions) {
    const d = new Date(s.updated_at ?? s.created_at);
    d.setHours(0, 0, 0, 0);
    if (d >= today) {
      buckets["Today"].push(s);
    } else if (d >= yesterday) {
      buckets["Yesterday"].push(s);
    } else if (d >= thirtyDaysAgo) {
      buckets["Previous 30 Days"].push(s);
    } else {
      const label = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      if (!monthBuckets[label]) monthBuckets[label] = [];
      monthBuckets[label].push(s);
    }
  }

  for (const [label, items] of Object.entries(buckets)) {
    if (items.length > 0) groups.push({ label, items });
  }
  for (const [label, items] of Object.entries(monthBuckets)) {
    if (items.length > 0) groups.push({ label, items });
  }
  return groups;
}

export function SearchModal({ open, onClose, onSelect, onNewChat, sessions }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ChatSession[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Search — debounced, hits backend for logged-in users
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await sessionsApi.getAll(1, query.trim());
        const list = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
        setResults(list);
      } catch {
        // fallback: filter local sessions
        const q = query.toLowerCase();
        setResults(sessions.filter((s) => s.title?.toLowerCase().includes(q)));
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, sessions]);

  const displaySessions = query.trim() ? results : sessions;
  const groups = groupByDate(displaySessions);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-[var(--background)] rounded-2xl border border-[var(--border)] shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
          {searching ? (
            <Loader2 className="w-4 h-4 text-[var(--muted)] shrink-0 animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-[var(--muted)] shrink-0" />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats..."
            className="flex-1 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] bg-transparent focus:outline-none"
          />
          <button onClick={onClose} className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto flex-1">
          {/* New chat */}
          <button
            onClick={() => { onNewChat(); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors border-b border-[var(--border)]"
          >
            <div className="w-6 h-6 rounded-lg border border-[var(--border)] flex items-center justify-center">
              <Plus className="w-3.5 h-3.5 text-[var(--muted)]" />
            </div>
            <span className="font-medium">New chat</span>
          </button>

          {groups.length === 0 && query.trim() && !searching && (
            <p className="text-center text-sm text-[var(--muted)] py-10">No results for "{query}"</p>
          )}

          {groups.map((group) => (
            <div key={group.label}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] px-4 py-2 bg-[var(--surface)]">
                {group.label}
              </p>
              {group.items.map((s) => (
                <button
                  key={s.session_id}
                  onClick={() => { onSelect(s.session_id); onClose(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[var(--muted)] shrink-0" />
                  <span className="truncate">{s.title || "Untitled"}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}