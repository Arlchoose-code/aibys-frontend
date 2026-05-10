"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { User } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Loader2, Pencil, Trash2, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [tierValue, setTierValue] = useState(1);
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers();
      setUsers(res.data ?? []);
    } catch {
      toast.error("Gagal memuat users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSaveTier = async () => {
    if (!editUser) return;
    setSaving(true);
    try {
      await adminApi.updateUserTier(editUser.id, tierValue);
      toast.success("Tier diperbarui");
      setEditUser(null);
      fetchUsers();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    setSaving(true);
    try {
      await adminApi.deleteUser(deleteUser.id);
      toast.success("User dihapus");
      setDeleteUser(null);
      fetchUsers();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">Users</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Manajemen pengguna terdaftar</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--muted)]" />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          {/* Desktop table */}
          <table className="hidden sm:table w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Tier</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Bergabung</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] bg-[var(--surface)]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--surface-2)] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                        <UserIcon className="w-3.5 h-3.5 text-[var(--muted)]" />
                      </div>
                      <div>
                        <p className="font-medium text-[var(--foreground)] text-sm">{u.name}</p>
                        <p className="text-xs text-[var(--muted)]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === "admin" ? "info" : "default"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="default">Tier {u.tier}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--muted)] whitespace-nowrap">
                    {new Date((u as any).created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setEditUser(u); setTierValue(u.tier); }} className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      {u.role !== "admin" && (
                        <button onClick={() => setDeleteUser(u)} className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile card list */}
          <div className="sm:hidden divide-y divide-[var(--border)] bg-[var(--surface)]">
            {users.map((u) => (
              <div key={u.id} className="flex items-start gap-3 px-4 py-4">
                <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <UserIcon className="w-4 h-4 text-[var(--muted)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)] truncate">{u.name}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{u.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant={u.role === "admin" ? "info" : "default"}>{u.role}</Badge>
                    <Badge variant="default">Tier {u.tier}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => { setEditUser(u); setTierValue(u.tier); }} className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  {u.role !== "admin" && (
                    <button onClick={() => setDeleteUser(u)} className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit User" size="sm">
        {editUser && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-[var(--muted)]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">{editUser.name}</p>
                <p className="text-xs text-[var(--muted)]">{editUser.email}</p>
              </div>
            </div>
            <Input label="Tier (1–4)" type="number" min={1} max={4} value={tierValue} onChange={(e) => setTierValue(Number(e.target.value))} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditUser(null)}>Batal</Button>
              <Button onClick={handleSaveTier} loading={saving}>Simpan</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteUser} onClose={() => setDeleteUser(null)} title="Hapus User" size="sm">
        {deleteUser && (
          <>
            <p className="text-sm text-[var(--muted)]">
              Yakin hapus user <span className="font-semibold text-[var(--foreground)]">{deleteUser.name}</span>? Semua data chat mereka ikut terhapus.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="secondary" onClick={() => setDeleteUser(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete} loading={saving}>Hapus</Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}