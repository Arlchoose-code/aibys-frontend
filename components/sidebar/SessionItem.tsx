"use client";

import { useState, useRef, useEffect } from "react";
import {
  Pin, Pencil, Trash2, Check, X, MoreHorizontal,
  FileText, FileCode, Printer, Share2
} from "lucide-react";
import { clsx } from "clsx";
import { ChatSession } from "@/types";
import { sessionsApi } from "@/lib/api";
import { ShareModal } from "@/components/chat/ShareModal";
import toast from "react-hot-toast";

interface SessionItemProps {
  session: ChatSession;
  active: boolean;
  onClick: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
  onPin: () => void;
}

export function SessionItem({
  session,
  active,
  onClick,
  onRename,
  onDelete,
  onPin,
}: SessionItemProps) {
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [title, setTitle] = useState(session.title);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [loadingShare, setLoadingShare] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitle(session.title);
  }, [session.title]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleRename = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== session.title) {
      onRename(trimmed);
    } else {
      setTitle(session.title);
    }
    setEditing(false);
  };

  const safeFilename = (ext: string) => {
    const base = session.title
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "_")
      .slice(0, 60) || "chat_export";
    return `${base}.${ext}`;
  };

  const handleExport = async (format: "md" | "txt") => {
    setMenuOpen(false);
    try {
      await sessionsApi.downloadExport(session.session_id, format, safeFilename(format));
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch {
      toast.error("Failed to export");
    }
  };

  const handleExportPDF = () => {
    setMenuOpen(false);
    sessionsApi.openHtmlExport(session.session_id);
  };

  const handleShare = async () => {
    setMenuOpen(false);
    setLoadingShare(true);
    try {
      const res = await fetch(`/api/sessions/${session.session_id}/share`, { method: "POST" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? "Gagal");
      const url = `${window.location.origin}${data.data.url}`;
      setShareUrl(url);
      setShareModalOpen(true);
    } catch (err: any) {
      toast.error(err.message ?? "Gagal membuat share link");
    } finally {
      setLoadingShare(false);
    }
  };

  return (
    <>
      <div
        className={clsx(
          "group relative flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-colors text-sm",
          active
            ? "bg-[var(--surface-2)] text-[var(--foreground)]"
            : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
        )}
        onClick={() => !editing && !menuOpen && onClick()}
      >
        {session.is_pinned && (
          <Pin className="w-3 h-3 shrink-0 text-[var(--muted)] rotate-45" />
        )}

        {editing ? (
          <input
            ref={inputRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") { setTitle(session.title); setEditing(false); }
            }}
            onBlur={handleRename}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 bg-transparent outline-none text-[var(--foreground)] text-sm min-w-0"
          />
        ) : (
          <span
  className="flex-1 truncate"
  title={session.title}
>
  {session.title}
</span>
        )}

        {editing ? (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button onMouseDown={(e) => e.preventDefault()} onClick={handleRename}
              className="p-0.5 rounded hover:text-green-600 transition-colors">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setTitle(session.title); setEditing(false); }}
              className="p-0.5 rounded hover:text-red-500 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            className={clsx(
              "flex items-center gap-1 transition-opacity",
              "opacity-100 md:opacity-0 md:group-hover:opacity-100",
              menuOpen && "md:opacity-100"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={(e) => { e.stopPropagation(); onPin(); }}
              className="p-0.5 rounded hover:text-[var(--foreground)] transition-colors"
              title={session.is_pinned ? "Unpin" : "Pin"}
            >
              <Pin className="w-3.5 h-3.5" />
            </button>

            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
                className="p-0.5 rounded hover:text-[var(--foreground)] transition-colors"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 z-30 w-48 rounded-lg border border-[var(--border)] bg-[var(--background)] shadow-xl py-1 text-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => { setMenuOpen(false); setEditing(true); }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Rename
                  </button>

                  <button
                    onClick={handleShare}
                    disabled={loadingShare}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {loadingShare ? "Loading..." : "Share"}
                  </button>

                  <div className="my-1 border-t border-[var(--border)]" />

                  <div className="px-3 py-1 text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wide">
                    Export
                  </div>
                  <button onClick={() => handleExport("md")}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                    <FileCode className="w-3.5 h-3.5" /> Markdown (.md)
                  </button>
                  <button onClick={() => handleExport("txt")}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                    <FileText className="w-3.5 h-3.5" /> Plain text (.txt)
                  </button>
                  <button onClick={handleExportPDF}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                    <Printer className="w-3.5 h-3.5" /> Print / PDF
                  </button>

                  <div className="my-1 border-t border-[var(--border)]" />

                  <button
                    onClick={() => { setMenuOpen(false); onDelete(); }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Share modal — render outside item div biar ga ke-clip */}
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        sessionTitle={session.title}
        shareUrl={shareUrl}
      />
    </>
  );
}