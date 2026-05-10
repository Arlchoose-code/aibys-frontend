"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Eye, EyeOff } from "lucide-react";

export function RegisterForm() {
  const { register, loading, error } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Basic client-side validation
    if (name.trim().length < 2) {
      setLocalError("Nama minimal 2 karakter");
      return;
    }
    if (password.length < 6) {
      setLocalError("Password minimal 6 karakter");
      return;
    }

    await register(name.trim(), email.trim().toLowerCase(), password);
  };

  const displayError = localError ?? error;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Nama"
        type="text"
        placeholder="John Doe"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoComplete="name"
        minLength={2}
      />

      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--foreground)]">Password</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={6}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 pr-10 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] transition-colors focus:outline-none focus:ring-1 focus:ring-zinc-400 hover:border-[var(--muted)]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {displayError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {displayError}
        </p>
      )}

      <Button type="submit" loading={loading} className="w-full mt-1">
        Daftar
      </Button>

      <div className="relative flex items-center gap-2">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <span className="text-xs text-[var(--muted)]">atau</span>
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>

      <div className="flex flex-col gap-2">
        <Link
          href="/auth/login"
          className="w-full rounded-lg border border-[var(--border)] py-2 text-sm text-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
        >
          Sudah punya akun? Masuk
        </Link>
        <button
          type="button"
          onClick={() => router.push("/chat")}
          className="w-full rounded-lg py-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        >
          Lanjut sebagai Guest
        </button>
      </div>
    </form>
  );
}