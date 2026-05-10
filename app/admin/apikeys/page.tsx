"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { APIKey } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Plus, Trash2, Loader2, Copy, Check, Key } from "lucide-react";
import toast from "react-hot-toast";

const ALL_PERMISSIONS = ["chat", "vision", "search"];

export default function AdminAPIKeysPage() {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteKey, setDeleteKey] = useState<APIKey | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [form, setForm] = useState({
    user_id: "",
    name: "",
    permissions: ["chat"] as string[],
    token_quota: 1000000,
  });

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAPIKeys();
      setKeys(res.data ?? []);
    } catch {
      toast.error("Gagal memuat API keys");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.user_id) {
      toast.error("Nama dan user ID wajib diisi");
      return;
    }
    setCreating(true);
    try {
      await adminApi.createAPIKey({ ...form, user_id: Number(form.user_id) });
      toast.success("API key berhasil dibuat");
      setCreateOpen(false);
      setForm({ user_id: "", name: "", permissions: ["chat"], token_quota: 1000000 });
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteKey) return;
    setDeleting(true);
    try {
      await adminApi.deleteAPIKey(deleteKey.id);
      toast.success("API key dihapus");
      setDeleteKey(null);
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = async (key: APIKey) => {
    await navigator.clipboard.writeText(key.key);
    setCopiedId(key.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success("API key disalin");
  };

  const togglePermission = (p: string) => {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(p)
        ? f.permissions.filter((x) => x !== p)
        : [...f.permissions, p],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">API Keys</h1>
          <p className="text-sm text-[var(--muted)] mt-1">Kelola akses programmatic ke Aibys</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm">
          <Plus className="w-4 h-4" /> Buat API Key
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--muted)]" />
        </div>
      ) : (
        <div className="space-y-3">
          {keys.length === 0 ? (
            <p className="text-center text-sm text-[var(--muted)] py-12">Belum ada API key</p>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0">
                  <Key className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-[var(--foreground)]">{k.name}</p>
                    <Badge variant={k.is_active ? "success" : "default"}>{k.is_active ? "Aktif" : "Nonaktif"}</Badge>
                    {k.permissions.map((p) => (
                      <Badge key={p} variant="info">{p}</Badge>
                    ))}
                  </div>
                  <p className="text-xs font-mono text-[var(--muted)] mt-1 truncate">{k.key}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--muted)]">
                    <span>Quota: {k.token_quota.toLocaleString()}</span>
                    <span>Used: {k.token_used.toLocaleString()}</span>
                    {k.last_used_at && (
                      <span>Last: {new Date(k.last_used_at).toLocaleDateString("id-ID")}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleCopy(k)}
                    className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                    title="Salin key"
                  >
                    {copiedId === k.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setDeleteKey(k)}
                    className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Buat API Key" size="md">
        <div className="flex flex-col gap-4">
          <Input
            label="User ID"
            type="number"
            placeholder="1"
            value={form.user_id}
            onChange={(e) => setForm((f) => ({ ...f, user_id: e.target.value }))}
          />
          <Input
            label="Nama Key"
            placeholder="My App Production"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Token Quota"
            type="number"
            value={form.token_quota}
            onChange={(e) => setForm((f) => ({ ...f, token_quota: Number(e.target.value) }))}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--foreground)]">Permissions</label>
            <div className="flex gap-3">
              {ALL_PERMISSIONS.map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(p)}
                    onChange={() => togglePermission(p)}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <span className="text-sm text-[var(--foreground)] capitalize">{p}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button onClick={handleCreate} loading={creating}>Buat</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteKey} onClose={() => setDeleteKey(null)} title="Hapus API Key" size="sm">
        {deleteKey && (
          <>
            <p className="text-sm text-[var(--muted)]">
              Yakin hapus API key <span className="font-semibold text-[var(--foreground)]">{deleteKey.name}</span>? Semua request pakai key ini akan gagal.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="secondary" onClick={() => setDeleteKey(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete} loading={deleting}>Hapus</Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}