"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@/hooks/useChat";
import { useModels } from "@/hooks/useModels";
import { usePersonas } from "@/hooks/usePersonas";
import { useSessions } from "@/hooks/useSessions";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { InputBar } from "@/components/chat/InputBar";
import { ChatList } from "@/components/sidebar/ChatList";
import { NewChatButton } from "@/components/sidebar/NewChatButton";
import { SearchModal } from "@/components/sidebar/SearchModal";
import { ThoughtPanel } from "@/components/chat/ThoughtPanel";
import { sessionsApi, authApi } from "@/lib/api";
import { addGuestSessionId } from "@/lib/guestSessions";
import { ProfileMenu } from "@/components/sidebar/ProfileMenu";
import { SettingsModal } from "@/components/settings/SettingsModal";
import {
  Menu, Sparkles, ChevronDown, LogOut, Star, Check, Search, PanelLeft,
} from "lucide-react";
import { clsx } from "clsx";
import { ModelConfig, Persona, User, SearchResult, SearchStep } from "@/types";
import toast from "react-hot-toast";

interface ChatPageClientProps {
  initialSessionId?: string;
}

interface ThoughtData {
  thinkingDurationMs?: number;
  searchSteps?: SearchStep[];
  searchResults?: SearchResult[];
}

export default function ChatPageClient({ initialSessionId }: ChatPageClientProps) {
  const router = useRouter();
  const { models, defaultModel, persistedModel, persistModelChoice } = useModels();
  const { personas } = usePersonas();
  const {
    sessions, loading: sessionsLoading,
    fetchSessions, deleteSession, renameSession, pinSession,
    addSessionToList, updateSessionTitle,
  } = useSessions();

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const isLoggedInRef = useRef(false);
  const sessionLoadAttemptedRef = useRef(false);
  const userPickedModelRef = useRef(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [selectedModel, setSelectedModel] = useState<ModelConfig | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [thinkOn, setThinkOn] = useState(false);
  const [searchOn, setSearchOn] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Thought panel state
  const [thoughtPanelOpen, setThoughtPanelOpen] = useState(false);
  const [thoughtData, setThoughtData] = useState<ThoughtData | null>(null);

  useEffect(() => {
    if (window.innerWidth >= 768) setSidebarOpen(true);
  }, []);

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [modelDropdown, setModelDropdown] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(initialSessionId ?? null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    authApi.me()
      .then((res) => { const u = res.data ?? null; setUser(u); isLoggedInRef.current = !!u; })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (selectedModel) return;
    const modelToUse = persistedModel ?? defaultModel;
    if (modelToUse) {
      setSelectedModel(modelToUse);
      setThinkOn((modelToUse.think_enabled ?? false) && modelToUse.think_default);
      setSearchOn((modelToUse.search_enabled ?? false) && (modelToUse.search_default ?? false));
      if (persistedModel) userPickedModelRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultModel, persistedModel]);

  useEffect(() => {
    if (!selectedModel) return;
    if (thinkOn && !selectedModel.think_enabled) setThinkOn(false);
    if (searchOn && !selectedModel.search_enabled) setSearchOn(false);
  }, [selectedModel, thinkOn, searchOn]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
        setModelDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSessionCreated = useCallback(
    (newSessionId: string) => {
      setActiveSessionId(newSessionId);
      window.history.replaceState(null, "", `/chat/${newSessionId}`);
      if (isLoggedInRef.current) {
        addSessionToList({
          id: 0, session_id: newSessionId, title: "New Chat", is_pinned: false,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        } as any);
      } else {
        addGuestSessionId(newSessionId);
        addSessionToList({
          id: 0, session_id: newSessionId, title: "New Chat", is_pinned: false,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        } as any);
      }
    },
    [addSessionToList]
  );

  const handleTitleUpdate = useCallback(
    (updatedSessionId: string) => {
      setTimeout(() => {
        sessionsApi.getDetail(updatedSessionId)
          .then((res) => {
            const s = res.data?.session;
            if (s?.title && s.title !== "New Chat") {
              updateSessionTitle(updatedSessionId, s.title);
            }
          })
          .catch(() => {});
      }, 2000);
    },
    [updateSessionTitle]
  );

  const { messages, streaming, searchingQuery, sessionId, sendMessage, stopStreaming, loadSession, resetChat, editMessage, continueGeneration, switchBranch } = useChat({
    modelId: selectedModel?.id ?? 0,
    personaId: selectedPersona?.id,
    think: thinkOn,
    search: searchOn,
    onSessionCreated: handleSessionCreated,
    onTitleUpdate: handleTitleUpdate,
  });

  const applySessionContext = useCallback((session: any) => {
    if (!session) return;
    if (session.model_config_id) {
      const sessionModel = models.find((m) => m.id === session.model_config_id);
      if (sessionModel) {
        setSelectedModel(sessionModel);
        userPickedModelRef.current = true;
        persistModelChoice(sessionModel.id);
        setThinkOn((sessionModel.think_enabled ?? false) && sessionModel.think_default);
        setSearchOn((sessionModel.search_enabled ?? false) && (sessionModel.search_default ?? false));
      }
    }
    if (session.persona_id) {
      const sessionPersona = personas.find((p) => p.id === session.persona_id);
      if (sessionPersona) setSelectedPersona(sessionPersona);
    } else {
      setSelectedPersona(null);
    }
  }, [models, personas, persistModelChoice]);

  useEffect(() => {
    if (!initialSessionId) return;
    if (sessionLoadAttemptedRef.current) return;
    if (models.length === 0) return;
    sessionLoadAttemptedRef.current = true;
    if (sessionId === initialSessionId) return;
    sessionsApi.getDetail(initialSessionId)
      .then((res) => {
        const { session, history, histories } = res.data;
        loadSession(history ?? histories ?? [], session.session_id);
        applySessionContext(session);
      })
      .catch((err: any) => {
        if (err?.status !== 401) toast.error("Failed to load session");
        router.replace("/chat");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models]);

  const handleSelectSession = useCallback(async (sid: string) => {
    try {
      const res = await sessionsApi.getDetail(sid);
      const { session, history, histories } = res.data;
      loadSession(history ?? histories ?? [], session.session_id);
      applySessionContext(session);
      setActiveSessionId(sid);
      router.push(`/chat/${sid}`);
      if (window.innerWidth < 768) setSidebarOpen(false);
      setThoughtPanelOpen(false); // close panel saat ganti session
    } catch { toast.error("Failed to load session"); }
  }, [loadSession, router, applySessionContext]);

  const handleNewChat = useCallback(() => {
    resetChat();
    setActiveSessionId(null);
    router.push("/chat");
    if (window.innerWidth < 768) setSidebarOpen(false);
    setThoughtPanelOpen(false);
  }, [resetChat, router]);

  const handleDelete = useCallback(async (sid: string) => {
    await deleteSession(sid);
    if (sid === activeSessionId) { resetChat(); setActiveSessionId(null); router.push("/chat"); }
    toast.success("Session deleted");
  }, [deleteSession, activeSessionId, resetChat, router]);

  const handleRegenerate = useCallback(async () => {
    if (!selectedModel) return;
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) await sendMessage(lastUser.content, undefined, lastUser.id);
  }, [selectedModel, messages, sendMessage]);

  const handleOpenThought = useCallback((data: ThoughtData) => {
    setThoughtData(data);
    setThoughtPanelOpen(true);
  }, []);

  const handleCloseThought = useCallback(() => {
    setThoughtPanelOpen(false);
  }, []);



  const handleLogout = async () => { await authApi.logout(); router.push("/auth/login"); };

  const sortedModels = [...models].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  return (
    <div className="flex h-screen bg-[var(--background)] overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <SearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelect={handleSelectSession}
        onNewChat={handleNewChat}
        sessions={sessions}
      />

      <aside className={clsx(
        "fixed md:relative z-30 md:z-auto flex flex-col h-full bg-[var(--surface)] border-r border-[var(--border)] transition-all duration-300 overflow-hidden",
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        sidebarOpen ? "md:w-64" : "md:w-0 md:border-r-0",
        "w-64"
      )}>
        <div className="flex flex-col h-full w-64">
          <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border)] shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[var(--foreground)] flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-[var(--background)]" />
              </div>
              <span className="font-semibold text-sm text-[var(--foreground)]">Aibys</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
              title="Close sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 py-3 flex flex-col gap-1.5 shrink-0">
            <NewChatButton onClick={handleNewChat} />
            <button
              onClick={() => setSearchModalOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] border border-[var(--border)] transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-1 text-left">Search chats...</span>
              <kbd className="text-[10px] font-mono bg-[var(--surface-2)] border border-[var(--border)] rounded px-1.5 py-0.5">⌘K</kbd>
            </button>
          </div>

          <div className="flex-1 px-3 overflow-hidden flex flex-col">
            <ChatList
              sessions={sessions}
              activeSessionId={activeSessionId}
              loading={sessionsLoading}
              onSelect={handleSelectSession}
              onRename={renameSession}
              onDelete={handleDelete}
              onPin={pinSession}
            />
          </div>

          <div className="px-3 py-3 border-t border-[var(--border)] shrink-0">
            {user ? (
              <ProfileMenu
                user={user}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenHelp={() => window.open("mailto:support@aibys.ai", "_blank")}
                onOpenAdmin={() => router.push("/admin")}
                onLogout={handleLogout}
              />
            ) : (
              <div className="px-1 py-1">
                <button
                  onClick={() => router.push("/auth/login")}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 active:scale-[0.98] transition-all duration-150"
                >
                  <LogOut className="w-3.5 h-3.5 rotate-180 shrink-0" />
                  <div className="text-left">
                    <p className="text-xs font-semibold leading-tight">Sign in</p>
                    <p className="text-[10px] opacity-60 leading-tight">to save your history</p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main + ThoughtPanel container — relative supaya panel posisinya bisa absolute di kanan */}
      <main className="flex-1 flex min-w-0 h-full overflow-hidden relative">
        {/* Chat content — shrink saat panel open di desktop */}
        <div className={clsx(
          "flex flex-col min-w-0 h-full overflow-hidden transition-all duration-300",
          thoughtPanelOpen ? "md:flex-1 md:mr-[380px] lg:mr-[420px]" : "flex-1"
        )}>
          <header className="flex items-center gap-2 px-3 md:px-4 py-2.5 border-b border-[var(--border)] bg-[var(--background)] shrink-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="hidden md:flex p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
                title="Open sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}

            <div className="relative" ref={modelDropdownRef}>
              <button
                onClick={() => setModelDropdown(!modelDropdown)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-2)] border border-[var(--border)] transition-colors"
              >
                <span className="max-w-[120px] sm:max-w-none truncate">{selectedModel?.display_name ?? "Select Model"}</span>
                {selectedModel?.is_default && <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />}
                <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
              </button>

              {modelDropdown && (
                <div className="absolute top-full left-0 mt-1 z-10 min-w-[280px] max-w-sm rounded-xl border border-[var(--border)] bg-[var(--background)] shadow-xl overflow-hidden">
                  {sortedModels.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        if (selectedModel?.id !== m.id) {
                          resetChat();
                          setActiveSessionId(null);
                          router.push("/chat");
                        }
                        userPickedModelRef.current = true;
                        persistModelChoice(m.id);
                        setSelectedModel(m);
                        setThinkOn((m.think_enabled ?? false) && m.think_default);
                        setSearchOn((m.search_enabled ?? false) && (m.search_default ?? false));
                        setModelDropdown(false);
                      }}
                      className={clsx(
                        "w-full text-left px-4 py-3 text-sm transition-colors border-b border-[var(--border)] last:border-0 flex items-start gap-3",
                        selectedModel?.id === m.id ? "bg-[var(--surface-2)]" : "hover:bg-[var(--surface)]"
                      )}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--foreground)] truncate">{m.display_name}</span>
                          {m.is_default && <span className="text-[10px] font-medium text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5 shrink-0">Default</span>}
                        </div>
                        {m.description && <p className="text-xs text-[var(--muted)] mt-0.5 leading-snug">{m.description}</p>}
                        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-[var(--muted)]">
                          {m.think_enabled && <span title="Think mode">🧠</span>}
                          {m.search_enabled && <span title="Web search">🌐</span>}
                          {m.supports_vision && <span title="Vision">👁️</span>}
                          {m.supports_files && <span title="File upload">📎</span>}
                        </div>
                      </div>
                      {selectedModel?.id === m.id && <Check className="w-4 h-4 text-[var(--foreground)] shrink-0 mt-0.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {personas.length > 0 && (
              <div className="hidden sm:flex items-center gap-1 overflow-x-auto flex-1 scrollbar-none">
                <button
                  onClick={() => setSelectedPersona(null)}
                  className={clsx(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                    !selectedPersona ? "bg-[var(--foreground)] text-[var(--background)]" : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                  )}
                >
                  Default
                </button>
                {personas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPersona(selectedPersona?.id === p.id ? null : p)}
                    className={clsx(
                      "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                      selectedPersona?.id === p.id ? "bg-[var(--foreground)] text-[var(--background)]" : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    {p.icon} {p.name}
                  </button>
                ))}
              </div>
            )}

            {authChecked && !user && (
              <button
                onClick={() => router.push("/auth/login")}
                className="ml-auto shrink-0 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 rotate-180" />
                <span className="hidden sm:inline">Sign in</span>
              </button>
            )}
          </header>

          <ChatWindow
            messages={messages}
            streaming={streaming}
            searchingQuery={searchingQuery}
            thinkMode={thinkOn}
            isGuest={!user}
            onRegenerate={handleRegenerate}
            onEdit={editMessage}
            onContinue={continueGeneration}
            onSwitchBranch={switchBranch}
            onOpenThought={handleOpenThought}
          />

          <div className="px-3 md:px-4 py-3 md:py-4 shrink-0 border-t border-[var(--border)] bg-[var(--background)]">
            <div className="max-w-3xl mx-auto">
              <InputBar
                onSend={sendMessage}
                onStop={stopStreaming}
                streaming={streaming}
                think={thinkOn}
                search={searchOn}
                onThinkChange={setThinkOn}
                onSearchChange={setSearchOn}
                disabled={!selectedModel}
                thinkEnabled={selectedModel?.think_enabled ?? false}
                searchEnabled={selectedModel?.search_enabled ?? false}
                supportsVision={selectedModel?.supports_vision ?? false}
                supportsFiles={selectedModel?.supports_files ?? true}
                allModels={models}
              />
              <p className="text-center text-[10px] text-[var(--muted)] mt-2">
                AI can make mistakes. Verify important information.
              </p>
            </div>
          </div>
        </div>

        {/* Thought Panel — slide-in dari kanan */}
        <ThoughtPanel
          open={thoughtPanelOpen}
          onClose={handleCloseThought}
          thinkingDurationMs={
            streaming
              ? messages[messages.length - 1]?.thinking_duration_ms
              : thoughtData?.thinkingDurationMs
          }
          searchSteps={
            streaming
              ? messages[messages.length - 1]?.searchSteps
              : thoughtData?.searchSteps
          }
          searchResults={
            streaming
              ? messages[messages.length - 1]?.searchResults
              : thoughtData?.searchResults
          }
          streaming={streaming}
        />
      </main>

      {user && (
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          user={user}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}