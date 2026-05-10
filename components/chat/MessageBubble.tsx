"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Copy, Check, RotateCcw, User, Sparkles, FileText, X, Download, Pencil, Play, ChevronLeft, ChevronRight, Brain, ChevronRight as ChevronRightIcon, Terminal } from "lucide-react";
import { clsx } from "clsx";
import { resolveAttachmentUrl } from "@/lib/files";
import { ChatHistory, SearchResult, SearchStep } from "@/types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import type { Components } from "react-markdown";

interface MessageBubbleProps {
  message: ChatHistory;
  onRegenerate?: () => void;
  onEdit?: (id: number, content: string) => void;
  onContinue?: (id: number) => void;
  onSwitchBranch?: (messageId: number, branchId: number, direction: "prev" | "next") => void;
  onOpenThought?: (data: {
    thinkingDurationMs?: number;
    searchSteps?: SearchStep[];
    searchResults?: SearchResult[];
  }) => void;
  isLast?: boolean;
  isGuest?: boolean;
  streaming?: boolean;
  currentSearchQuery?: string | null;
}

function CodeBlock({ children, className }: { children?: React.ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(() => {
    const text = typeof children === "string" ? children : "";
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [children]);
  const lang = className?.replace("language-", "") ?? "";
  return (
    <div className="relative group/code my-3">
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#111] rounded-t-lg border border-b-0 border-[#333]">
        <span className="text-[10px] font-mono text-[#888] uppercase tracking-widest">{lang || "code"}</span>
        <button onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-[#888] hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-white/10"
        >
          {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="!mt-0 !rounded-t-none !border-t-0">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

function preprocessContent(content: string): string {
  let result = content.replace(/<br\s*\/?>/gi, "\n").replace(/&lt;br\s*\/?&gt;/gi, "\n");
  return result;
}

// Parse download links from AI response
// Supports both formats:
// 1. <DOWNLOAD:filename.py:/api/workspace/.../files/filename.py>
// 2. [label](/api/workspace/.../files/filename.py) — old markdown format
function parseDownloadTags(content: string): Array<{ type: "text" | "download"; text?: string; filename?: string; url?: string }> {
  const parts: Array<{ type: "text" | "download"; text?: string; filename?: string; url?: string }> = [];
  // Match both <DOWNLOAD:...> and markdown links to workspace
  const regex = /<DOWNLOAD:([^:>]+):([^>]+)>|\[([^\]]*)\]\((\/api\/workspace\/[^)]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    if (match.index > last) parts.push({ type: "text", text: content.slice(last, match.index) });
    if (match[1]) {
      // <DOWNLOAD:filename:url> format
      parts.push({ type: "download", filename: match[1], url: match[2] });
    } else {
      // markdown [label](url) format — extract filename from URL
      const url = match[4];
      const filename = url.split("/").pop() ?? match[3] ?? "file";
      parts.push({ type: "download", filename, url });
    }
    last = match.index + match[0].length;
  }
  if (last < content.length) parts.push({ type: "text", text: content.slice(last) });
  return parts;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${Math.round(ms / 1000)}s`;
}


/** Deteksi apakah content adalah inject dokumen dari backend (bukan pesan asli user) */
function isDocumentDump(content: string): boolean {
  return content.trimStart().startsWith("=== DOKUMEN:");
}

/** Ekstrak pesan asli user dari content yang sudah di-inject dokumen */
function extractUserMessage(content: string): string {
  const endMarker = "=== AKHIR DOKUMEN ===";
  const endIdx = content.lastIndexOf(endMarker);
  if (endIdx !== -1) {
    return content.slice(endIdx + endMarker.length).trim();
  }
  const parts = content.split("\n\n");
  const last = parts[parts.length - 1].trim();
  if (last.startsWith("===") || last.startsWith("<") || last.length > 500) return "";
  return last;
}

export function MessageBubble({
  message, onRegenerate, onEdit, onContinue, onSwitchBranch, onOpenThought,
  isLast, isGuest, streaming, currentSearchQuery,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startEdit = () => { setEditContent(message.content); setEditing(true); };
  const cancelEdit = () => { setEditing(false); setEditContent(message.content); };
  const saveEdit = () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === message.content) { cancelEdit(); return; }
    onEdit?.(message.id, trimmed);
    setEditing(false);
  };

  useEffect(() => {
    if (editing && textareaRef.current) {
      const el = textareaRef.current;
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 400) + "px";
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editing]);

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") { e.preventDefault(); cancelEdit(); }
    else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); saveEdit(); }
  };

  const handleEditInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditContent(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 400) + "px";
    }
  };

  const isUser = message.role === "user";
  const canEdit = isUser && !!onEdit && !streaming;

  const displayContent = isUser && isDocumentDump(message.content)
    ? extractUserMessage(message.content)
    : message.content;

  // Detect download links from AI workspace
  const parseFileLink = (href: string, _label: string) => {
    if (href.startsWith('/api/workspace/')) {
      // Always get filename from href, never from label (label can be corrupted markdown)
      const filename = decodeURIComponent(href.split('/').pop() ?? '');
      const ext = filename.split('.').pop()?.toLowerCase() ?? '';
      const icons: Record<string, string> = {
        py: '🐍', js: '📜', ts: '📜', tsx: '⚛️', jsx: '⚛️',
        html: '🌐', css: '🎨', json: '📋', md: '📝',
        zip: '📦', tar: '📦', pdf: '📄', txt: '📄',
        go: '🐹', rs: '🦀', java: '☕', cpp: '⚙️', c: '⚙️',
        sh: '🖥️', docx: '📝', xlsx: '📊', pptx: '📊',
      };
      const icon = icons[ext] ?? '📄';
      return { isFile: true, filename, icon, href };
    }
    return { isFile: false, filename: '', icon: '', href };
  };

  const markdownComponents: Components = {
    pre: ({ children }) => <>{children}</>,
    a: ({ href, children, ...props }) => {
      // Fix corrupted workspace URLs like /api/workspace/.../files/[hello.py](http://hello.py)
      // remark-gfm sometimes corrupts filenames with dots in hrefs
      if (href && href.includes("/api/workspace/") && href.includes("[")) {
        const fixedHref = href.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
        const filename = fixedHref.split("/").pop() ?? "file";
        return (
          <a href={fixedHref} download={filename}
            className="inline-flex items-center gap-2 my-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors text-sm text-[var(--foreground)] no-underline group"
          >
            <span className="text-lg leading-none">📄</span>
            <span className="flex flex-col min-w-0">
              <span className="font-medium text-xs truncate">{filename}</span>
              <span className="text-[10px] text-[var(--muted)]">Click to download</span>
            </span>
            <Download className="w-3.5 h-3.5 text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors ml-auto shrink-0" />
          </a>
        );
      }
      if (href) {
        const label = typeof children === 'string' ? children : '';
        const { isFile, filename, icon } = parseFileLink(href, label);
        if (isFile) {
          return (
            <a
              href={href}
              download={filename}
              className="inline-flex items-center gap-2 my-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors text-sm text-[var(--foreground)] no-underline group"
            >
              <span className="text-lg leading-none">{icon}</span>
              <span className="flex flex-col min-w-0">
                <span className="font-medium text-xs truncate">{filename}</span>
                <span className="text-[10px] text-[var(--muted)]">Click to download</span>
              </span>
              <Download className="w-3.5 h-3.5 text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors ml-auto shrink-0" />
            </a>
          );
        }
      }
      return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
    },
    code: ({ className, children, ...props }) => {
      const isInline = !className;
      if (isInline) return <code className={className} {...props}>{children}</code>;
      return <CodeBlock className={className}>{children as string}</CodeBlock>;
    },
  };

  // Show thought header kalau ada thinking duration, search steps, atau search results
  // bash-only steps don't count as "Thought" data - they show in Activity panel anyway
  const nonBashSteps = message.searchSteps?.filter(s => s.type !== "bash") ?? [];
  const hasBashSteps = message.searchSteps?.some(s => s.type === "bash") ?? false;
  const hasThoughtData =
    !!message.thinking_duration_ms ||
    nonBashSteps.length > 0 ||
    (message.searchResults && message.searchResults.length > 0) ||
    hasBashSteps;

  // Saat streaming + last + thinking: tampilkan "Thinking..."
  // Saat streaming + last + searching: tampilkan "Searching: query..."
  const isLiveThinking = streaming && isLast;
  const showLiveBadge = isLiveThinking && (currentSearchQuery || (message.thinking && !message.content));

  // Header text
  let headerText = "";
  let headerClickable = false;

  const isBashCmd = (q: string) =>
    !q.startsWith("http") && q.length > 3 && (
      q.includes(" ") || q.includes(">") || q.includes("|") ||
      /^(python|node|go|bash|cat|echo|pip|npm|git|curl|wget|ls|mkdir|cd|cp|mv|rm|zip|tar|pandoc|wsl|sh|chmod)/.test(q)
    );

  if (showLiveBadge) {
    if (currentSearchQuery) {
      const isFetch = currentSearchQuery.startsWith("http://") || currentSearchQuery.startsWith("https://");
      const isBash = isBashCmd(currentSearchQuery);
      headerText = isFetch
        ? `Reading: "${currentSearchQuery.length > 50 ? currentSearchQuery.slice(0, 50) + "..." : currentSearchQuery}"`
        : isBash
        ? `Running command`
        : `Searching: "${currentSearchQuery}"`;
    } else {
      headerText = "Thinking...";
    }
    headerClickable = true;
  } else if (hasThoughtData && !isUser) {
    const parts: string[] = [];
    if (message.thinking_duration_ms && message.thinking_duration_ms > 500) {
      parts.push(`Thought for ${formatDuration(message.thinking_duration_ms)}`);
    } else {
      parts.push("Thought");
    }
    const sourceCount = message.searchResults?.length ?? 0;
    if (sourceCount > 0) {
      parts.push(`${sourceCount} source${sourceCount > 1 ? "s" : ""}`);
    }
    // If only bash steps, show different header
    if (hasBashSteps && nonBashSteps.length === 0 && !message.thinking_duration_ms) {
      const bashCount = message.searchSteps?.filter(s => s.type === "bash").length ?? 0;
      parts.push(`Ran ${bashCount} command${bashCount > 1 ? "s" : ""}`);
    }
    headerText = parts.join(" · ");
    // Clickable kalau ada search step atau sources (bukan cuma thinking pure)
    headerClickable =
      (message.searchSteps && message.searchSteps.length > 0) ||
      (message.searchResults && message.searchResults.length > 0) || false;
  }

  const handleHeaderClick = () => {
    if (!headerClickable || !onOpenThought) return;
    onOpenThought({
      thinkingDurationMs: message.thinking_duration_ms,
      searchSteps: message.searchSteps,
      searchResults: message.searchResults,
    });
  };

  return (
    <>
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" onClick={() => setLightbox(null)}>
            <X className="w-5 h-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="Preview" className="max-w-full max-h-[90vh] rounded-xl object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <div className={clsx("flex gap-3 group", isUser ? "flex-row-reverse" : "flex-row")}>
        <div className={clsx(
          "w-7 h-7 rounded-full shrink-0 flex items-center justify-center mt-1",
          isUser ? "bg-[var(--foreground)] text-[var(--background)]" : "bg-[var(--surface-2)] border border-[var(--border)]"
        )}>
          {isUser ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-[var(--foreground)]" />}
        </div>

        <div className={clsx("flex flex-col gap-1 max-w-[85%] md:max-w-[75%]", isUser ? "items-end" : "items-start")}>
          {/* Attachments */}
          {isUser && message.attachments && message.attachments.length > 0 && !editing && (
            <div className="flex flex-wrap gap-2 mb-1 max-w-full">
              {message.attachments.map((att, i) => {
                const url = resolveAttachmentUrl(att, message.session_id, isGuest);
                const isImage = att.type === "image" || att.is_image;
                const displayName = att.filename ?? att.name ?? "file";
                const isPdf = displayName.toLowerCase().endsWith(".pdf") || att.mime_type === "application/pdf";
                return (
                  <div key={att.id ?? i} className="rounded-xl overflow-hidden border border-[var(--border)] max-w-full">
                    {isImage && url ? (
                      <button onClick={() => setLightbox(url)}
                        className="block w-24 h-24 sm:w-32 sm:h-32 hover:opacity-90 active:scale-95 transition-all"
                        title="Click to enlarge"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={displayName} className="w-full h-full object-cover" />
                      </button>
                    ) : (
                      <a
                        href={url ?? "#"}
                        {...(!isPdf ? { download: displayName } : {})}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 bg-[var(--surface-2)] hover:bg-[var(--surface)] w-[160px] sm:w-[200px] max-w-full transition-colors group/file"
                        title={displayName}
                      >
                        <FileText className="w-4 h-4 text-[var(--muted)] shrink-0" />
                        <span className="text-xs text-[var(--foreground)] truncate flex-1 min-w-0">{displayName}</span>
                        <Download className="w-3 h-3 text-[var(--muted)] shrink-0 opacity-0 group-hover/file:opacity-100 transition-opacity" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {editing ? (
            <div className="w-full min-w-[280px] sm:min-w-[400px] flex flex-col gap-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3">
              <textarea ref={textareaRef} value={editContent}
                onChange={handleEditInput} onKeyDown={handleEditKeyDown}
                rows={1}
                className="w-full resize-none bg-transparent text-sm text-[var(--foreground)] focus:outline-none"
                style={{ maxHeight: "400px" }}
              />
              <div className="flex items-center justify-end gap-2">
                <button onClick={cancelEdit}
                  className="px-3 py-1 rounded-md text-xs text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                >Cancel</button>
                <button onClick={saveEdit}
                  disabled={!editContent.trim() || editContent.trim() === message.content}
                  className="px-3 py-1 rounded-md text-xs bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                >Save & Submit</button>
              </div>
              <p className="text-[10px] text-[var(--muted)] text-right">Ctrl+Enter to save, Esc to cancel</p>
            </div>
          ) : (
            <>
              {/* Thought header — live atau static */}
              {!isUser && headerText && (
                headerClickable ? (
                  <button
                    onClick={handleHeaderClick}
                    className="flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-1"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span className="font-medium">{headerText}</span>
                    <ChevronRightIcon className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    onClick={handleHeaderClick}
                    className={clsx(
                      "flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-1",
                      showLiveBadge && "animate-pulse"
                    )}
                  >
                    {currentSearchQuery && isBashCmd(currentSearchQuery)
                      ? <Terminal className="w-3.5 h-3.5 text-green-500" />
                      : <Brain className="w-3.5 h-3.5" />}
                    <span className="font-medium">{headerText}</span>
                    <ChevronRightIcon className="w-3 h-3 opacity-50" />
                  </button>
                )
              )}

              {(isUser ? !!displayContent : true) && (
                <div className={clsx(
                  "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  isUser
                    ? "bg-[var(--foreground)] text-[var(--background)] rounded-tr-sm"
                    : "bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] rounded-tl-sm w-full"
                )}>
                  {isUser ? (
                    <p className="whitespace-pre-wrap break-words">{displayContent}</p>
                  ) : (
                    <div className="markdown-body min-h-[1.25rem]">
                      {message.content ? (
                        <>
                          {parseDownloadTags(message.content).map((part, pi) => {
                            if (part.type === "download" && part.filename && part.url) {
                              const ext = part.filename.split(".").pop()?.toLowerCase() ?? "";
                              const dlIcons: Record<string, string> = { py: "🐍", js: "📜", ts: "📜", tsx: "⚛️", jsx: "⚛️", html: "🌐", css: "🎨", json: "📋", md: "📝", zip: "📦", tar: "📦", pdf: "📄", txt: "📄", go: "🐹", rs: "🦀", java: "☕", sh: "🖥️", docx: "📝", xlsx: "📊" };
                              return (
                                <a key={pi} href={part.url} download={part.filename} className="inline-flex items-center gap-2 my-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors text-sm text-[var(--foreground)] no-underline group">
                                  <span className="text-lg leading-none">{dlIcons[ext] ?? "📄"}</span>
                                  <span className="flex flex-col min-w-0">
                                    <span className="font-medium text-xs truncate">{part.filename}</span>
                                    <span className="text-[10px] text-[var(--muted)]">Click to download</span>
                                  </span>
                                  <Download className="w-3.5 h-3.5 text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors ml-auto shrink-0" />
                                </a>
                              );
                            }
                            return part.text ? (
                              <ReactMarkdown key={pi} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={markdownComponents}>
                                {preprocessContent(part.text)}
                              </ReactMarkdown>
                            ) : null;
                          })}
                        </>
                      ) : null}
                      {streaming && isLast && (
                        <span className="inline-block w-1.5 h-4 bg-[var(--foreground)] animate-pulse ml-0.5 rounded-sm align-middle" />
                      )}
                      {!streaming && message.is_partial && (
                        <div className="mt-2 pt-2 border-t border-amber-200/50 flex items-center gap-1.5 text-[10px] text-amber-700">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Response paused — click Continue to resume
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {isUser && message.branch_type === "edit" && message.branches && message.branches.length > 1 && !editing && (
            <div className="flex items-center gap-1 text-[11px] text-[var(--muted)]">
              <button
                onClick={() => {
                  const activeIdx = message.branches!.findIndex(b => b.is_active);
                  const prevBranch = message.branches![Math.max(0, activeIdx - 1)];
                  onSwitchBranch?.(message.id, prevBranch.id, "prev");
                }}
                disabled={message.active_branch_index === 1}
                className="p-0.5 rounded hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="tabular-nums min-w-[28px] text-center">
                {message.active_branch_index ?? 1}/{message.branch_count ?? 1}
              </span>
              <button
                onClick={() => {
                  const activeIdx = message.branches!.findIndex(b => b.is_active);
                  const nextBranch = message.branches![Math.min(message.branches!.length - 1, activeIdx + 1)];
                  onSwitchBranch?.(message.id, nextBranch.id, "next");
                }}
                disabled={message.active_branch_index === message.branch_count}
                className="p-0.5 rounded hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!isUser && message.branch_type === "try_again" && message.branches && message.branches.length > 1 && (
            <div className="flex items-center gap-1 text-[11px] text-[var(--muted)] mt-1">
              <button
                onClick={() => {
                  const activeIdx = message.branches!.findIndex(b => b.is_active);
                  const prevBranch = message.branches![Math.max(0, activeIdx - 1)];
                  onSwitchBranch?.(message.id, prevBranch.id, "prev");
                }}
                disabled={message.active_branch_index === 1}
                className="p-0.5 rounded hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="tabular-nums min-w-[28px] text-center">
                {message.active_branch_index ?? 1}/{message.branch_count ?? 1}
              </span>
              <button
                onClick={() => {
                  const activeIdx = message.branches!.findIndex(b => b.is_active);
                  const nextBranch = message.branches![Math.min(message.branches!.length - 1, activeIdx + 1)];
                  onSwitchBranch?.(message.id, nextBranch.id, "next");
                }}
                disabled={message.active_branch_index === message.branch_count}
                className="p-0.5 rounded hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!streaming && !editing && (
            <div className={clsx(
              "flex items-center gap-1 transition-opacity",
              "opacity-100 md:opacity-0 md:group-hover:opacity-100",
              isLast && "md:opacity-100",
              isUser ? "flex-row-reverse" : "flex-row"
            )}>
              <button onClick={handleCopy}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              {canEdit && (
                <button onClick={startEdit}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              )}
              {!isUser && message.is_partial && onContinue && (
                <button onClick={() => onContinue(message.id)}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-amber-600 hover:text-amber-700 hover:bg-amber-50 transition-colors border border-amber-200"
                >
                  <Play className="w-3 h-3" />
                  Continue
                </button>
              )}
              {!isUser && isLast && onRegenerate && (
                <button onClick={onRegenerate}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                  <RotateCcw className="w-3 h-3" />
                  Try again
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}