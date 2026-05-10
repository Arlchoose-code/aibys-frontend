"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Link2, Trash2, Copy, Check, Loader2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

interface SharedLinkItem {
  id: number;
  token: string;
  session_id: string;
  title: string;
  url: string;
  created_at: string;
}

export function DataSettings() {
  const router = useRouter();
  const [links, setLinks] = useState<SharedLinkItem[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [revoking, setRevoking] = useState<number | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [loadingDeleteAll, setLoadingDeleteAll] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const fetchLinks = useCallback(async () => {
    setLoadingLinks(true);
    try {
      const res = await fetch("/api/share");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLinks(data.data ?? []);
    } catch {
      setLinks([]);
    } finally {
      setLoadingLinks(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleCopy = async (token: string) => {
    const url = `${window.location.origin}/share/${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedToken(token);
    toast.success("Link disalin!");
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const handleRevoke = async (link: SharedLinkItem) => {
    setRevoking(link.id);
    try {
      const res = await fetch(`/api/sessions/${link.session_id}/share`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Share link dihapus");
      setLinks((prev) => prev.filter((l) => l.id !== link.id));
    } catch {
      toast.error("Gagal menghapus share link");
    } finally {
      setRevoking(null);
    }
  };

  const handleDeleteAllChats = async () => {
    if (!confirmDeleteAll) {
      setConfirmDeleteAll(true);
      return;
    }
    setLoadingDeleteAll(true);
    try {
      const res = await fetch("/api/sessions/all", { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal");
      toast.success("Semua chat berhasil dihapus");
      router.push("/chat");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus semua chat");
    } finally {
      setLoadingDeleteAll(false);
      setConfirmDeleteAll(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Shared links */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-[var(--foreground)]">Shared links</h4>
          {links.length > 0 && (
            <span className="text-[10px] text-[var(--muted)]">{links.length} link aktif</span>
          )}
        </div>
        <p className="text-xs text-[var(--muted)] mb-3">
          Chat yang kamu share. Hapus link kapan aja buat revoke akses.
        </p>

        {loadingLinks ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--muted)]" />
          </div>
        ) : links.length === 0 ? (
          <div className="p-6 rounded-lg border border-dashed border-[var(--border)] text-center">
            <Link2 className="w-5 h-5 text-[var(--muted)] mx-auto mb-2" />
            <p className="text-xs text-[var(--muted)]">Belum ada chat yang di-share</p>
            <p className="text-[10px] text-[var(--muted)] mt-0.5">
              Share chat dari menu "..." di sidebar
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <div
                key={link.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--foreground)] truncate">
                    {link.title}
                  </p>
                  <p className="text-[10px] text-[var(--muted)] mt-0.5">
                    Di-share {link.created_at}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                    title="Buka"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleCopy(link.token)}
                    className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                    title="Salin link"
                  >
                    {copiedToken === link.token
                      ? <Check className="w-3.5 h-3.5 text-green-500" />
                      : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => handleRevoke(link)}
                    disabled={revoking === link.id}
                    className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    title="Hapus link"
                  >
                    {revoking === link.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete all chats */}
      <div className="border-t border-[var(--border)] pt-6">
        <h4 className="text-xs font-semibold text-red-500 mb-3">Danger Zone</h4>
        <div className="flex items-start justify-between gap-4 p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
          <div className="flex-1">
            <p className="text-xs font-medium text-red-600">Delete all chats</p>
            <p className="text-[10px] text-red-500/80 mt-0.5">
              {confirmDeleteAll
                ? "⚠️ Klik sekali lagi untuk konfirmasi. Semua chat + file akan dihapus!"
                : "Hapus semua chat history beserta file yang di-upload. Akun tetep ada."}
            </p>
          </div>
          <button
            onClick={handleDeleteAllChats}
            disabled={loadingDeleteAll}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {loadingDeleteAll
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : confirmDeleteAll ? "Konfirmasi" : "Delete all"}
          </button>
        </div>
      </div>
    </div>
  );
}