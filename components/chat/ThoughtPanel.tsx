"use client";

import { useEffect, useRef } from "react";
import { X, Search, Globe, ExternalLink, Link, Loader2, Terminal } from "lucide-react";
import { SearchResult, SearchStep } from "@/types";

interface ThoughtPanelProps {
  open: boolean;
  onClose: () => void;
  thinkingDurationMs?: number;
  searchSteps?: SearchStep[];
  searchResults?: SearchResult[];
  streaming?: boolean;
  currentSearchQuery?: string | null;
  thinkingText?: string;
}

// Filter description yang keliatan garbage (HTML sisa, teks navigasi, dll)
function cleanDescription(text: string | undefined): string | null {
  if (!text) return null;
  const t = text.trim();
  if (t.length < 20) return null;
  // Buang hanya kalau jelas-jelas garbage HTML/JS
  if (/<\/[a-z]+>|function\s*\(|\bEND SCRIPT\b/i.test(t)) return null;
  return t.length > 200 ? t.slice(0, 200) + "…" : t;
}

function getDomain(url: string): string {
  try { return new URL(url).hostname.replace("www.", ""); } catch { return url; }
}

function getFaviconUrl(url: string): string {
  try { return `https://www.google.com/s2/favicons?domain=${new URL(url).origin}&sz=32`; }
  catch { return ""; }
}

function formatDuration(ms: number): string {
  return ms < 1000 ? `${ms}ms` : `${Math.round(ms / 1000)}s`;
}

// Hasilkan judul deskriptif untuk tiap step seperti ChatGPT
function stepTitle(step: SearchStep): string {
  if (step.type === "bash") {
    const cmd = step.query.length > 55 ? step.query.slice(0, 55) + "…" : step.query;
    return `$ ${cmd}`;
  }
  const isFetch = step.type === "fetch" || step.query.startsWith("fetch:");
  const raw = step.query.replace(/^fetch:/, "");
  if (isFetch) {
    try { return `Reading ${new URL(raw).hostname.replace("www.", "")}`; }
    catch { return "Reading URL"; }
  }
  return `Searching ${raw}`;
}

// Sources untuk step search tertentu berdasarkan index
function sourcesForStep(
  stepIdx: number,
  allSteps: SearchStep[],
  allResults: SearchResult[]
): SearchResult[] {
  if (!allResults.length) return [];
  const searchIdxs = allSteps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.type !== "fetch" && !s.query.startsWith("fetch:"))
    .map(({ i }) => i);
  const rank = searchIdxs.indexOf(stepIdx);
  if (rank === -1) return [];
  const perStep = Math.ceil(allResults.length / Math.max(searchIdxs.length, 1));
  return allResults.slice(rank * perStep, rank * perStep + perStep).slice(0, 5);
}

export function ThoughtPanel({
  open,
  onClose,
  thinkingDurationMs,
  searchSteps = [],
  searchResults = [],
  streaming,
  currentSearchQuery,
}: ThoughtPanelProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Auto-scroll saat streaming
  useEffect(() => {
    if (streaming && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [searchSteps, streaming]);

  const isDone = !streaming;
  const sourceCount = searchResults.length;
  const stepCount = searchSteps.length;

  const headerTitle = isDone && thinkingDurationMs && thinkingDurationMs > 500
    ? `Activity · ${formatDuration(thinkingDurationMs)}`
    : "Activity";

  const liveLabel = (() => {
    if (!streaming || !currentSearchQuery) return null;
    const isFetch = currentSearchQuery.startsWith("http://") || currentSearchQuery.startsWith("https://");
    if (isFetch) {
      try { return `Reading ${new URL(currentSearchQuery).hostname.replace("www.", "")}…`; }
      catch { return "Reading URL…"; }
    }
    return `Searching ${currentSearchQuery}…`;
  })();

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/30 md:hidden transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed md:absolute right-0 top-0 bottom-0 z-50 md:z-auto w-full md:w-[380px] lg:w-[420px] bg-[var(--background)] border-l border-[var(--border)] flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] shrink-0">
          <div className="flex items-center gap-2">
            {streaming && <Loader2 className="w-3.5 h-3.5 text-[var(--muted)] animate-spin" />}
            <span className="text-sm font-semibold text-[var(--foreground)]">{headerTitle}</span>
            {isDone && sourceCount > 0 && (
              <span className="text-[11px] text-[var(--muted)]">
                · {sourceCount} source{sourceCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div ref={contentRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-1">

          {/* Thinking section header — hanya kalau ada steps */}
          {stepCount > 0 && (
            <p className="text-xs font-semibold text-[var(--foreground)] mb-3">Thinking</p>
          )}

          {/* Timeline steps */}
          {searchSteps.map((step, i) => {
            const isFetch = step.type === "fetch" || step.query.startsWith("fetch:");
            const isBash = step.type === "bash";
            const rawUrl = step.query.replace(/^fetch:/, "");
            const title = stepTitle(step);
            const stepSources = (isFetch || isBash) ? [] : sourcesForStep(i, searchSteps, searchResults);
            const isLast = i === stepCount - 1 && isDone;

            return (
              <div key={i} className="flex gap-3 pb-4">
                {/* Icon col */}
                <div className="flex flex-col items-center shrink-0 pt-0.5">
                  <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    {step.type === "bash"
                      ? <Terminal className="w-2.5 h-2.5 text-green-400" />
                      : isFetch
                      ? <Link className="w-2.5 h-2.5 text-[var(--muted)]" />
                      : <Search className="w-2.5 h-2.5 text-[var(--muted)]" />
                    }
                  </div>
                  {/* Vertical line ke step berikutnya */}
                  {!isLast && (
                    <div className="w-px flex-1 bg-[var(--border)] mt-1.5 min-h-[16px]" />
                  )}
                </div>

                {/* Content col */}
                <div className="flex-1 min-w-0 pt-0.5">
                  {/* Title — bold, bisa di-highlight */}
                  <p className="text-sm font-semibold text-[var(--foreground)] leading-snug mb-1">
                    {title}
                  </p>

                  {/* Source badges untuk search steps */}
                  {!isFetch && stepSources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {stepSources.slice(0, 3).map((src, si) => (
                        <a
                          key={si}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={src.title}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--border)] transition-colors max-w-[110px]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getFaviconUrl(src.url)}
                            alt=""
                            className="w-3 h-3 rounded-sm shrink-0 object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
                          <span className="text-[10px] text-[var(--muted)] truncate">
                            {getDomain(src.url)}
                          </span>
                        </a>
                      ))}
                      {stepSources.length > 3 && (
                        <span className="flex items-center px-1.5 py-0.5 text-[10px] text-[var(--muted)] bg-[var(--surface-2)] border border-[var(--border)] rounded-md">
                          +{stepSources.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Favicon badge untuk fetch steps */}
                  {isFetch && (() => {
                    const isPending = streaming && !step.description;
                    return (
                      <a
                        href={rawUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 mb-2 rounded-md bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--border)] transition-colors"
                      >
                        {isPending
                          ? <Loader2 className="w-3 h-3 text-[var(--muted)] animate-spin shrink-0" />
                          : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={getFaviconUrl(rawUrl)}
                              alt=""
                              className="w-3 h-3 rounded-sm shrink-0 object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          )
                        }
                        <span className="text-[10px] text-[var(--muted)] truncate max-w-[130px]">
                          {getDomain(rawUrl)}
                        </span>
                        {!isPending && <ExternalLink className="w-2 h-2 text-[var(--muted)] shrink-0" />}
                      </a>
                    );
                  })()}

                  {/* Reasoning body — inner monologue AI */}
                  {step.reasoning && (
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      {step.reasoning}
                    </p>
                  )}

                  {/* Fetch description preview */}
                  {isBash && step.description && (
                    <pre className="text-[10px] text-green-400 bg-black/80 rounded-md px-2.5 py-2 mt-1.5 overflow-x-auto max-h-28 font-mono leading-relaxed whitespace-pre-wrap">
                      {step.description.slice(0, 500)}{step.description.length > 500 ? "\n..." : ""}
                    </pre>
                  )}
                  {isFetch && (() => {
                    const desc = cleanDescription(step.description);
                    return desc ? (
                      <p className="text-[11px] text-[var(--muted)] leading-relaxed mt-1 italic line-clamp-3">
                        {desc}
                      </p>
                    ) : null;
                  })()}
                </div>
              </div>
            );
          })}

          {/* Live step saat masih streaming */}
          {streaming && liveLabel && (
            <div className="flex gap-3">
              <div className="flex flex-col items-center shrink-0 pt-0.5">
                <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center animate-pulse">
                  <Loader2 className="w-2.5 h-2.5 text-[var(--muted)] animate-spin" />
                </div>
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-sm font-semibold text-[var(--muted)] animate-pulse">{liveLabel}</p>
              </div>
            </div>
          )}

          {/* Done indicator */}
          {isDone && stepCount > 0 && (
            <div className="flex items-center gap-2 pt-1 pb-2">
              <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-[var(--muted)]" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="5" cy="5" r="4" />
                  <polyline points="2.5,5 4,6.5 7.5,3.5" />
                </svg>
              </div>
              <p className="text-xs text-[var(--muted)]">
                {thinkingDurationMs ? `Thought for ${formatDuration(thinkingDurationMs)}` : "Done"}
              </p>
            </div>
          )}

          {/* Sources section */}
          {sourceCount > 0 && (
            <div className="pt-3 mt-2 border-t border-[var(--border)]">
              <div className="flex items-center gap-1.5 mb-3">
                <Globe className="w-3.5 h-3.5 text-[var(--muted)]" />
                <span className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wide">
                  Sources · {sourceCount}
                </span>
              </div>
              <div className="space-y-2">
                {searchResults.map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-2.5 p-2.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getFaviconUrl(r.url)}
                      alt=""
                      className="w-4 h-4 rounded mt-0.5 shrink-0 object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[var(--foreground)] line-clamp-2 leading-snug group-hover:underline underline-offset-2 decoration-[var(--border)]">
                        {r.title}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] text-[var(--muted)] truncate">{getDomain(r.url)}</span>
                        <ExternalLink className="w-2.5 h-2.5 text-[var(--muted)] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {r.description && (
                        <p className="text-[10px] text-[var(--muted)] mt-1 line-clamp-2 leading-snug">
                          {r.description}
                        </p>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {stepCount === 0 && sourceCount === 0 && !streaming && (
            <div className="text-center py-8 text-xs text-[var(--muted)]">No activity to show</div>
          )}
        </div>
      </aside>
    </>
  );
}