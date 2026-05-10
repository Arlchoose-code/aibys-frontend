import { redirectIfAuth } from "@/lib/auth";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Sparkles } from "lucide-react";

export const metadata = {
  title: "Daftar — Aibys",
};

export default async function RegisterPage() {
  await redirectIfAuth();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-[var(--background)]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[var(--foreground)] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[var(--background)]" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-[var(--foreground)]">
              {process.env.NEXT_PUBLIC_APP_NAME ?? "Aibys"}
            </h1>
            <p className="text-sm text-[var(--muted)] mt-0.5">Bikin akun baru</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}