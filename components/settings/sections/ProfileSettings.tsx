"use client";

import { useState } from "react";
import { User } from "@/types";
import { authApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface ProfileSettingsProps {
  user: User;
}

export function ProfileSettings({ user }: ProfileSettingsProps) {
  const router = useRouter();

  // Edit nama
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);

  // Ganti password
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Danger zone
  const [loadingLogoutAll, setLoadingLogoutAll] = useState(false);
  const [loadingDeleteAccount, setLoadingDeleteAccount] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === user.name) return;
    if (trimmed.length < 2) {
      toast.error("Nama minimal 2 karakter");
      return;
    }
    setSavingName(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Gagal update nama");
      }
      toast.success("Nama berhasil diupdate");
    } catch (err: any) {
      toast.error(err.message ?? "Gagal update nama");
      setName(user.name);
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("Isi semua field password");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }
    if (newPassword === oldPassword) {
      toast.error("Password baru tidak boleh sama dengan password lama");
      return;
    }

    setSavingPassword(true);
    try {
      // 1. Ganti password
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Gagal ganti password");
      }

      // 2. Logout all devices (token lama jadi invalid)
      await fetch("/api/auth/logout-all", { method: "POST" });

      // 3. Clear local auth + redirect ke login
      toast.success("Password berhasil diganti. Silakan login ulang.");
      await authApi.logout();
      router.push("/auth/login");
    } catch (err: any) {
      toast.error(err.message ?? "Gagal ganti password");
      setSavingPassword(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    setLoadingLogoutAll(true);
    try {
      const res = await fetch("/api/auth/logout-all", { method: "POST" });
      if (!res.ok) throw new Error("Gagal");
      toast.success("Berhasil logout dari semua device");
      await authApi.logout();
      router.push("/auth/login");
    } catch {
      toast.error("Gagal logout dari semua device");
    } finally {
      setLoadingLogoutAll(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setLoadingDeleteAccount(true);
    try {
      const res = await fetch("/api/auth/account", { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal");
      toast.success("Akun berhasil dihapus");
      await authApi.logout();
      router.push("/auth/login");
    } catch {
      toast.error("Gagal menghapus akun");
    } finally {
      setLoadingDeleteAccount(false);
      setConfirmDelete(false);
    }
  };

  // Validasi realtime konfirmasi password
  const passwordMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  return (
    <div className="flex flex-col gap-6">
      {/* Nama */}
      <div>
        <h4 className="text-xs font-semibold text-[var(--foreground)] mb-3">Data diri</h4>
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Nama</label>
            <div className="flex gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-zinc-400"
                placeholder="Nama kamu"
              />
              <button
                onClick={handleSaveName}
                disabled={savingName || name.trim() === user.name || name.trim().length < 2}
                className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors disabled:opacity-40 flex items-center gap-1.5 text-xs font-medium"
              >
                {savingName
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : <Check className="w-3.5 h-3.5" />}
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Email</label>
            <div className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-sm text-[var(--muted)] cursor-not-allowed select-none">
              {user.email}
            </div>
            <p className="text-[10px] text-[var(--muted)] mt-1">Email tidak bisa diubah</p>
          </div>

          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Tier</label>
            <div className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-sm text-[var(--muted)] cursor-not-allowed select-none">
              Tier {user.tier}
            </div>
          </div>
        </div>
      </div>

      {/* Ganti password */}
      <div className="border-t border-[var(--border)] pt-6">
        <h4 className="text-xs font-semibold text-[var(--foreground)] mb-1">Ganti password</h4>
        <p className="text-[10px] text-[var(--muted)] mb-3">
          Setelah ganti password, kamu akan di-logout dari semua device.
        </p>
        <div className="flex flex-col gap-3">
          {/* Password lama */}
          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Password lama</label>
            <div className="relative">
              <input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Password saat ini"
                autoComplete="current-password"
                className="w-full px-3 py-2 pr-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
              <button type="button" onClick={() => setShowOld(!showOld)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Password baru */}
          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Password baru</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                className="w-full px-3 py-2 pr-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Konfirmasi password baru */}
          <div>
            <label className="text-xs text-[var(--muted)] mb-1 block">Konfirmasi password baru</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang password baru"
                autoComplete="new-password"
                className={`w-full px-3 py-2 pr-10 rounded-lg border text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 transition-colors bg-[var(--surface)] ${
                  passwordMismatch
                    ? "border-red-400 focus:ring-red-400"
                    : "border-[var(--border)] focus:ring-zinc-400"
                }`}
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordMismatch && (
              <p className="text-[10px] text-red-500 mt-1">Password tidak cocok</p>
            )}
          </div>

          <button
            onClick={handleChangePassword}
            disabled={savingPassword || !oldPassword || !newPassword || !confirmPassword || passwordMismatch}
            className="w-full sm:w-auto px-4 py-2 rounded-lg text-xs font-medium bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {savingPassword ? "Menyimpan..." : "Ganti password"}
          </button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="border-t border-[var(--border)] pt-6">
        <h4 className="text-xs font-semibold text-red-500 mb-3">Danger Zone</h4>
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-4 p-3 rounded-lg border border-[var(--border)]">
            <div className="flex-1">
              <p className="text-xs font-medium text-[var(--foreground)]">Log out semua device</p>
              <p className="text-[10px] text-[var(--muted)] mt-0.5">Keluar dari semua sesi aktif di device lain.</p>
            </div>
            <button
              onClick={handleLogoutAllDevices}
              disabled={loadingLogoutAll}
              className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
            >
              {loadingLogoutAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Log out all"}
            </button>
          </div>

          <div className="flex items-start justify-between gap-4 p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
            <div className="flex-1">
              <p className="text-xs font-medium text-red-600">Delete account</p>
              <p className="text-[10px] text-red-500/80 mt-0.5">
                {confirmDelete
                  ? "⚠️ Klik sekali lagi untuk konfirmasi. Tidak bisa di-undo!"
                  : "Hapus akun permanen beserta semua chat dan file."}
              </p>
            </div>
            <button
              onClick={handleDeleteAccount}
              disabled={loadingDeleteAccount}
              className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              {loadingDeleteAccount
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : confirmDelete ? "Konfirmasi" : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}