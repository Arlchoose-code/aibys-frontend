import { clsx } from "clsx";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  sub?: string;
  color?: "brand" | "green" | "yellow" | "red";
}

export function StatsCard({ label, value, icon: Icon, sub, color = "brand" }: StatsCardProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 md:p-5 flex items-start gap-3 md:gap-4">
      <div className={clsx(
        "w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0",
        {
          "bg-zinc-100 text-zinc-700": color === "brand",
          "bg-green-50 text-green-600": color === "green",
          "bg-amber-50 text-amber-600": color === "yellow",
          "bg-red-50 text-red-500": color === "red",
        }
      )}>
        <Icon className="w-4 h-4 md:w-5 md:h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-[var(--muted)] font-medium leading-tight">{label}</p>
        <p className="text-xl md:text-2xl font-bold text-[var(--foreground)] mt-0.5 leading-tight">{value}</p>
        {sub && <p className="text-xs text-[var(--muted)] mt-1 leading-tight">{sub}</p>}
      </div>
    </div>
  );
}