import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles, Globe, ExternalLink, Plus, MessageSquare } from "lucide-react";
import SourceCards from "@/components/chat/SourceCards";

const API_URL = process.env.API_URL!;
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Aibys";

async function getSharedChat(token: string) {
  try {
    const res = await fetch(`${API_URL}/api/share/${token}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await getSharedChat(token);
  return {
    title: data ? `${data.session.title} — ${APP_NAME}` : `Chat tidak ditemukan — ${APP_NAME}`,
  };
}

interface SearchResult {
  title: string;
  url: string;
  description?: string;
}



export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await getSharedChat(token);
  if (!data) notFound();

  const { session, sharer, history } = data;

  return (
    <div className="flex h-screen bg-[var(--background)] overflow-hidden">
      {/* Sidebar minimal */}
      <aside className="hidden sm:flex flex-col w-56 shrink-0 border-r border-[var(--border)] bg-[var(--surface)]">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-[var(--border)]">
          <Link href="/chat" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--foreground)] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-[var(--background)]" />
            </div>
            <span className="font-semibold text-sm text-[var(--foreground)]">{APP_NAME}</span>
          </Link>
        </div>

        {/* New Chat button */}
        <div className="p-3">
          <Link
            href="/chat"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Link>
        </div>

        {/* Info shared chat */}
        <div className="px-3 mt-2">
          <div className="px-3 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
            <div className="flex items-center gap-1.5 mb-1">
              <MessageSquare className="w-3 h-3 text-[var(--muted)]" />
              <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wide">Shared chat</span>
            </div>
            <p className="text-xs text-[var(--foreground)] font-medium line-clamp-2">{session.title}</p>
            <p className="text-[10px] text-[var(--muted)] mt-0.5">oleh {sharer.name}</p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-auto p-3 border-t border-[var(--border)]">
          <Link
            href="/auth/register"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity"
          >
            Daftar gratis
          </Link>
          <p className="text-[10px] text-[var(--muted)] text-center mt-2">
            Mulai chat dengan AI
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="sm:hidden flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]">
          <Link href="/chat" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--foreground)] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-[var(--background)]" />
            </div>
            <span className="font-semibold text-sm text-[var(--foreground)]">{APP_NAME}</span>
          </Link>
          <Link href="/chat"
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity">
            Coba gratis →
          </Link>
        </header>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6">
            {/* Session title */}
            <div className="mb-6 pb-4 border-b border-[var(--border)]">
              <h1 className="text-lg font-bold text-[var(--foreground)]">{session.title}</h1>
              <p className="text-xs text-[var(--muted)] mt-1">
                Di-share oleh{" "}
                <span className="font-medium text-[var(--foreground)]">{sharer.name}</span>
                {" · "}
                {new Date(session.created_at).toLocaleDateString("id-ID", {
                  day: "numeric", month: "long", year: "numeric",
                })}
              </p>
            </div>

            {/* Messages */}
            <div className="flex flex-col gap-6">
              {history.map((msg: any) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-[var(--foreground)] flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--background)]" />
                    </div>
                  )}

                  <div className={msg.role === "user" ? "max-w-[75%]" : "flex-1 min-w-0"}>
                    {msg.role === "user" ? (
                      <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-[var(--surface-2)] border border-[var(--border)]">
                        <p className="text-sm text-[var(--foreground)] whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>
                    ) : (
                      <div>
                        {msg.tool_used === "web_search" && (
                          <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted)] mb-2">
                            <Globe className="w-3 h-3" />
                            <span>Menggunakan web search</span>
                          </div>
                        )}
                        {msg.searchResults && msg.searchResults.length > 0 && (
                          <SourceCards results={msg.searchResults} />
                        )}
                        <div className="prose prose-sm max-w-none text-[var(--foreground)] markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold text-[var(--muted)]">
                      U
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* CTA bottom */}
            <div className="mt-10 p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-center">
              <div className="w-9 h-9 rounded-xl bg-[var(--foreground)] flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-4 h-4 text-[var(--background)]" />
              </div>
              <p className="text-sm font-semibold text-[var(--foreground)] mb-1">
                Chat ini dibuat di {APP_NAME}
              </p>
              <p className="text-xs text-[var(--muted)] mb-4">
                Tanya apa aja ke AI — gratis, tanpa ribet.
              </p>
              <div className="flex gap-2 justify-center">
                <Link href="/auth/register"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity">
                  Daftar gratis
                </Link>
                <Link href="/chat"
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors">
                  Coba dulu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}