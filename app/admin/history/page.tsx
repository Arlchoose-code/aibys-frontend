"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { ChatSession, ChatHistory } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Loader2, MessageSquare, Globe, ChevronRight, FileText, ChevronLeft } from "lucide-react";
import { clsx } from "clsx";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";

// ── helpers ──────────────────────────────────────────────────────────────────

function isDocumentDump(content: string): boolean {
  return content.trimStart().startsWith("=== DOKUMEN:");
}

function extractUserMessage(content: string): string {
  const endMarker = "=== AKHIR DOKUMEN ===";
  const endIdx = content.lastIndexOf(endMarker);
  if (endIdx !== -1) return content.slice(endIdx + endMarker.length).trim();
  const parts = content.split("\n\n");
  const last = parts[parts.length - 1].trim();
  if (last.startsWith("===") || last.startsWith("<") || last.length > 500) return "";
  return last;
}

function getDisplayContent(msg: ChatHistory): string {
  if (msg.role === "user" && isDocumentDump(msg.content)) {
    return extractUserMessage(msg.content);
  }
  return msg.content;
}

// Group messages by branch — tampilkan active branch per parent message
// Karena admin view nggak perlu branch switching, cukup filter is_active saja
// tapi backend nggak return branch info di admin endpoint, jadi kita tampilkan
// semua message secara flat tapi skip duplikat (ciri branch: content sama, created_at beda tipis)
function deduplicateByBranch(history: ChatHistory[]): ChatHistory[] {
  // Untuk admin view: tampilkan semua message, cukup hide yang jelas duplikat inject dokumen
  return history;
}

// ── attachment URL ────────────────────────────────────────────────────────────

function getAttachmentUrl(att: { id?: number; session_id?: string }, sessionId: string): string {
  if (!att.id) return "#";
  // Admin pakai auth token, bukan guest session — cukup /api/files/:id
  return `/api/files/${att.id}`;
}

// ── component ─────────────────────────────────────────────────────────────────

export default function AdminHistoryPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    adminApi.getHistory()
      .then((res) => setSessions(res.data.data ?? []))
      .catch(() => toast.error("Failed to load history"))
      .finally(() => setLoading(false));
  }, []);

  const handleViewSession = async (sid: string) => {
    setSelectedSession(sid);
    setHistoryLoading(true);
    try {
      const res = await adminApi.getHistoryDetail(sid);
      setHistory(res.data.history ?? []);
    } catch {
      toast.error("Failed to load session detail");
    } finally {
      setHistoryLoading(false);
    }
  };

  const displayHistory = deduplicateByBranch(history);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">History</h1>
        <p className="text-sm text-[var(--muted)] mt-1">All conversation sessions</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-5 h-5 animate-spin text-[var(--muted)]" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] py-16 text-center">
          <MessageSquare className="w-8 h-8 text-[var(--muted)] mx-auto mb-3" />
          <p className="text-sm text-[var(--muted)]">No history yet</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          {/* Desktop table */}
          <table className="hidden sm:table w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Title</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] bg-[var(--surface)]">
              {sessions.map((s) => (
                <tr
                  key={s.session_id}
                  className="hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                  onClick={() => handleViewSession(s.session_id)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
                      <span className="text-[var(--foreground)] font-medium truncate max-w-[200px] lg:max-w-xs">{s.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--muted)] whitespace-nowrap">
                    {s.user_id ? `#${s.user_id}` : "Guest"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--muted)] whitespace-nowrap">
                    {new Date(s.created_at).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ChevronRight className="w-4 h-4 text-[var(--muted)] ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile card list */}
          <div className="sm:hidden divide-y divide-[var(--border)] bg-[var(--surface)]">
            {sessions.map((s) => (
              <button
                key={s.session_id}
                className="w-full flex items-start gap-3 px-4 py-4 hover:bg-[var(--surface-2)] transition-colors text-left"
                onClick={() => handleViewSession(s.session_id)}
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0 mt-0.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[var(--muted)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)] truncate">{s.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[var(--muted)]">{s.user_id ? `#${s.user_id}` : "Guest"}</span>
                    <span className="text-[var(--border)]">·</span>
                    <span className="text-xs text-[var(--muted)]">
                      {new Date(s.created_at).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--muted)] shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={!!selectedSession}
        onClose={() => { setSelectedSession(null); setHistory([]); }}
        title="Conversation Detail"
        size="lg"
      >
        {historyLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--muted)]" />
          </div>
        ) : (
          <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {displayHistory.length === 0 && (
              <p className="text-center text-sm text-[var(--muted)] py-8">No messages</p>
            )}
            {displayHistory.map((msg) => {
              const displayContent = getDisplayContent(msg);
              const hasAttachments = msg.attachments && msg.attachments.length > 0;

              return (
                <div
                  key={msg.id}
                  className={clsx(
                    "rounded-xl px-4 py-3 text-sm",
                    msg.role === "user"
                      ? "bg-[var(--surface-2)] border border-[var(--border)] ml-4 sm:ml-8"
                      : "bg-[var(--surface)] border border-[var(--border)] mr-4 sm:mr-8"
                  )}
                >
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={msg.role === "user" ? "info" : "default"}>{msg.role}</Badge>
                    {msg.tool_used && (
                      <Badge variant="success">
                        <Globe className="w-3 h-3 mr-1" />{msg.tool_used}
                      </Badge>
                    )}
                    {msg.is_partial && (
                      <Badge variant="warning">partial</Badge>
                    )}
                    <span className="text-[10px] text-[var(--muted)] ml-auto">
                      {msg.token_count} tokens · {new Date(msg.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {/* Attachments */}
                  {hasAttachments && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {msg.attachments!.map((att) => {
                        const isImage = att.is_image || att.type === "image";
                        const displayName = att.filename ?? att.name ?? "file";
                        const url = getAttachmentUrl(att, msg.session_id);
                        const isPdf = displayName.toLowerCase().endsWith(".pdf") || att.mime_type === "application/pdf";

                        return (
                          <div
                            key={att.id ?? displayName}
                            className="rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--background)]"
                          >
                            {isImage ? (
                              <a href={url} target="_blank" rel="noopener noreferrer" className="block">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={url}
                                  alt={displayName}
                                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover hover:opacity-90 transition-opacity"
                                />
                              </a>
                            ) : (
                              <a
                                href={url}
                                {...(!isPdf ? { download: displayName } : {})}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-2.5 py-1.5 hover:bg-[var(--surface-2)] transition-colors max-w-[200px]"
                                title={displayName}
                              >
                                <FileText className="w-4 h-4 text-[var(--muted)] shrink-0" />
                                <span className="text-xs text-[var(--foreground)] truncate flex-1">
                                  {displayName}
                                </span>
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Content */}
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none text-[var(--foreground)]">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    displayContent ? (
                      <p className="whitespace-pre-wrap break-words text-[var(--foreground)]">{displayContent}</p>
                    ) : null
                  )}

                  {/* Branch info kalau ada */}
                  {msg.branch_count && msg.branch_count > 1 && (
                    <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[var(--border)]">
                      <ChevronLeft className="w-3 h-3 text-[var(--muted)]" />
                      <span className="text-[10px] text-[var(--muted)]">
                        Branch {msg.active_branch_index ?? 1}/{msg.branch_count}
                      </span>
                      <ChevronRight className="w-3 h-3 text-[var(--muted)]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}