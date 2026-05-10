import { cookies } from "next/headers";
import { Users, MessageSquare, Cpu, Key, TrendingUp, CalendarDays } from "lucide-react";
import { StatsCard } from "@/components/admin/StatsCard";

async function getStats() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  try {
    const res = await fetch(`${process.env.API_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = await res.json();
    return data.data ?? null;
  } catch {
    return null;
  }
}

export default async function AdminDashboard() {
  const stats = await getStats();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">Dashboard</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Ringkasan aktivitas Aibys</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <StatsCard label="Total Users" value={stats?.total_users ?? "—"} icon={Users} color="brand" />
        <StatsCard label="Total Sesi" value={stats?.total_sessions ?? "—"} icon={MessageSquare} color="green" />
        <StatsCard label="Total Pesan" value={stats?.total_messages ?? "—"} icon={TrendingUp} color="brand" />
        <StatsCard label="API Keys Aktif" value={stats?.active_api_keys ?? "—"} icon={Key} color="yellow" />
        <StatsCard label="Sesi Hari Ini" value={stats?.today_sessions ?? "—"} icon={CalendarDays} color="green" sub="session baru hari ini" />
        <StatsCard label="User Baru" value={stats?.today_users ?? "—"} icon={Users} color="brand" sub="registrasi hari ini" />
      </div>
    </div>
  );
}