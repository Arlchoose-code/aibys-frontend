import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function getServerUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    const res = await fetch(`${process.env.API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = await res.json();
    return data.data ?? null;
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const user = await getServerUser();
  if (!user) redirect("/auth/login");
  return user;
}

export async function requireAdmin() {
  const user = await getServerUser();
  if (!user) redirect("/auth/login");
  if (user.role !== "admin") redirect("/chat");
  return user;
}

export async function redirectIfAuth() {
  const user = await getServerUser();
  if (user) redirect("/chat");
}