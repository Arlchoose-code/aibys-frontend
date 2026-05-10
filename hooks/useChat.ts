"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { streamChat, streamChatWithFile } from "@/lib/stream";
import { ChatMessage, ChatHistory, ChatAttachment, SearchResult, SearchStep } from "@/types";

interface UseChatOptions {
  modelId: number;
  personaId?: number;
  think?: boolean;
  search?: boolean;
  onSessionCreated?: (sessionId: string) => void;
  onTitleUpdate?: (sessionId: string) => void;
}

export function useChat(options: UseChatOptions) {
  const [messages, setMessages] = useState<ChatHistory[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [searchingQuery, setSearchingQuery] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const attachmentCacheRef = useRef<Map<number, ChatAttachment[]>>(new Map());
  const searchResultsCacheRef = useRef<Map<number, SearchResult[]>>(new Map());
  // Cache fetch descriptions per assistantId — key: url, value: preview text
  // Disimpan di ref supaya tidak hilang saat refetchSession overwrite state
  const fetchDescCacheRef = useRef<Map<string, string>>(new Map());
  const sessionIdRef = useRef<string | null>(null);
  const messagesRef = useRef<ChatHistory[]>([]);

  // Keep messagesRef in sync
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const updateSessionId = useCallback((sid: string | null) => {
    sessionIdRef.current = sid;
    setSessionId(sid);
  }, []);

  const loadSession = useCallback((histories: ChatHistory[], sid: string) => {
    abortRef.current?.abort();
    setStreaming(false);
    setSearchingQuery(null);
    setMessages(histories);
    updateSessionId(sid);
    searchResultsCacheRef.current.clear();
    fetchDescCacheRef.current.clear();
  }, [updateSessionId]);

  const resetChat = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setSearchingQuery(null);
    setMessages([]);
    updateSessionId(null);
    attachmentCacheRef.current.clear();
    searchResultsCacheRef.current.clear();
    fetchDescCacheRef.current.clear();
  }, [updateSessionId]);

  const refetchSession = useCallback(async (sid: string) => {
    try {
      const res = await fetch(`/api/sessions/${sid}`);
      const data = await res.json();
      if (data.success) {
        const histories = data.data.history ?? data.data.histories ?? [];
        setMessages(histories);
      }
    } catch (err) {
      console.error("Failed to refetch session:", err);
    }
  }, []);

  const sendMessage = useCallback(
    async (content: string, files?: File[], parentMessageId?: number) => {
      if (streaming) return;

      const attachments: ChatAttachment[] = files?.map((f) => ({
        name: f.name,
        type: f.type.startsWith("image/") ? "image" : "document",
        previewUrl: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
      })) ?? [];

      const userMsgId = Date.now();
      const assistantId = userMsgId + 1;

      const userMsg: ChatHistory = {
        id: userMsgId,
        session_id: sessionId ?? "",
        role: "user",
        content,
        token_count: 0,
        is_partial: false,
        created_at: new Date().toISOString(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      const assistantMsg: ChatHistory = {
        id: assistantId,
        session_id: sessionId ?? "",
        role: "assistant",
        content: "",
        thinking: "",
        token_count: 0,
        is_partial: false,
        created_at: new Date().toISOString(),
      };

      if (attachments.length > 0) {
        attachmentCacheRef.current.set(userMsgId, attachments);
      }

      if (parentMessageId) {
        const parentIdx = messages.findIndex((m) => m.id === parentMessageId);
        if (parentIdx !== -1) {
          const kept = messages.slice(0, parentIdx);
          setMessages([...kept, userMsg, assistantMsg]);
        } else {
          setMessages((prev) => [...prev, userMsg, assistantMsg]);
        }
      } else {
        setMessages((prev) => [...prev, userMsg, assistantMsg]);
      }

      setStreaming(true);
      setSearchingQuery(null);
      abortRef.current = new AbortController();

      let historyForAI: ChatHistory[];
      if (parentMessageId) {
        const parentIdx = messages.findIndex((m) => m.id === parentMessageId);
        historyForAI = parentIdx !== -1 ? messages.slice(0, parentIdx) : messages;
      } else {
        historyForAI = messages;
      }

      const chatMessages: ChatMessage[] = [
        ...historyForAI.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content },
      ];

      // Track thinking duration
      let thinkingStartTime: number | null = null;
      let thinkingEndTime: number | null = null;

      const handleChunk = (chunk: string) => {
        if (thinkingStartTime !== null && thinkingEndTime === null) {
          thinkingEndTime = Date.now();
          const duration = thinkingEndTime - thinkingStartTime;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, thinking_duration_ms: duration, content: m.content + chunk } : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((m) => m.id === assistantId ? { ...m, content: m.content + chunk } : m)
          );
        }
      };

      const handleThinking = (chunk: string) => {
        if (thinkingStartTime === null) {
          thinkingStartTime = Date.now();
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, thinking: (m.thinking ?? "") + chunk } : m
          )
        );
      };

      const generateSearchReasoning = (query: string, existingSteps: SearchStep[]): string => {
        const searchSteps = existingSteps.filter(s => s.type === "search");
        const searchCount = searchSteps.length;
        const prevQueries = searchSteps.map(s => s.query);
        const q = query.toLowerCase();

        if (searchCount === 0) {
          return `To answer this accurately, I need to look up current information. ` +
            `Let me search for "${query}" to find the latest data.`;
        }

        if (searchCount === 1) {
          const prev = prevQueries[0] ?? "";
          const prevWords = prev.toLowerCase().split(" ").filter((w: string) => w.length > 4);
          const isRefinement = prevWords.some((w: string) => q.includes(w));
          if (isRefinement) {
            return `The first search gave me a good overview. ` +
              `Now let me search "${query}" to get more specific and up-to-date details.`;
          }
          return `I have some initial information, but I want to cross-reference it. ` +
            `Searching "${query}" from a different angle to make sure my answer is accurate.`;
        }

        if (searchCount === 2) {
          return `I've gathered the main facts. Let me do one more search on "${query}" ` +
            `to clarify any remaining points and ensure a complete answer.`;
        }

        return `To be thorough, checking "${query}" as well. ` +
          `This should cover all aspects of your question.`;
      };

      // Cek apakah URL ini ada di pesan user (dikasih langsung, bukan AI temuin)
      const isUserProvidedURL = (url: string): boolean => {
        return content.includes(url) ||
          historyForAI.some(m => m.role === "user" && m.content.includes(url));
      };

      const generateFetchReasoning = (url: string, existingSteps: SearchStep[]): string => {
        const fetchCount = existingSteps.filter(s => s.type === "fetch").length;
        try {
          const domain = new URL(url).hostname.replace("www.", "");
          if (isUserProvidedURL(url)) {
            return `You shared a link from ${domain}. ` +
              `Let me read the full article to give you an accurate summary.`;
          }
          if (fetchCount === 0) {
            return `I found a relevant article on ${domain} from the search results. ` +
              `Let me read the full content to get accurate and detailed information.`;
          }
          return `There's additional useful content on ${domain}. ` +
            `Reading this to make sure I have a complete picture.`;
        } catch {
          return "Reading the full content of this page for more details.";
        }
      };

      const handleSearching = (query: string) => {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            const reasoning = generateSearchReasoning(query, m.searchSteps ?? []);
            const step: SearchStep = { query, timestamp: Date.now(), type: "search", reasoning };
            return { ...m, searchSteps: [...(m.searchSteps ?? []), step] };
          })
        );
        setSearchingQuery(query);
      };

      const handleFetchingURL = (url: string) => {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            const reasoning = generateFetchReasoning(url, m.searchSteps ?? []);
            const step: SearchStep = { query: url, timestamp: Date.now(), type: "fetch", reasoning };
            return { ...m, searchSteps: [...(m.searchSteps ?? []), step] };
          })
        );
        setSearchingQuery(url);
      };

      // handleFetchResult — dipanggil setelah backend selesai fetch URL
      // Simpan description ke ref DAN update state langsung
      const handleFetchResult = (url: string, preview: string) => {
        // Simpan ke ref dengan key "assistantId:url" supaya survive refetchSession
        fetchDescCacheRef.current.set(`${assistantId}:${url}`, preview);
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            const updatedSteps = (m.searchSteps ?? []).map((step) =>
              step.type === "fetch" && step.query === url
                ? { ...step, description: preview }
                : step
            );
            return { ...m, searchSteps: updatedSteps };
          })
        );
        setSearchingQuery(null);
      };

      const handleSearchResult = (results: SearchResult[]) => {
        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, searchResults: results } : m)
        );
        searchResultsCacheRef.current.set(assistantId, results);
        setSearchingQuery(null);
      };

      const handleBashStart = (command: string) => {
        // Set indicator di chat saat bash mulai running
        setSearchingQuery(command);
      };

      const handleBashExec = (command: string, output: string) => {
        const step: SearchStep = {
          query: command,
          timestamp: Date.now(),
          type: "bash",
          description: output,
          reasoning: `Running: ${command}`,
        };
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, searchSteps: [...(m.searchSteps ?? []), step] }
              : m
          )
        );
        setSearchingQuery(null);
      };

      // Reasoning: attach ke search step terakhir
      const handleReasoning = (text: string) => {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            const steps = m.searchSteps ?? [];
            if (steps.length === 0) return m;
            const updatedSteps = steps.map((step, i) =>
              i === steps.length - 1 ? { ...step, reasoning: text } : step
            );
            return { ...m, searchSteps: updatedSteps };
          })
        );
      };

      const handleDone = async (partial: boolean) => {
        // Pastikan thinking duration tersimpan
        if (thinkingStartTime !== null && thinkingEndTime === null) {
          thinkingEndTime = Date.now();
        }
        const finalDuration = thinkingStartTime && thinkingEndTime
          ? thinkingEndTime - thinkingStartTime
          : undefined;

        const sid = sessionIdRef.current;
        if (sid) {
          // Backup memory state (searchSteps, duration) sebelum refetch
          const currentMsg = messagesRef.current.find((m) => m.id === assistantId);
          const memorySteps = currentMsg?.searchSteps;
          const memoryThinking = currentMsg?.thinking;
          const memoryDuration = finalDuration ?? currentMsg?.thinking_duration_ms;

          await refetchSession(sid);

          // Re-apply memory state ke last assistant message setelah refetch
          if (memorySteps || memoryDuration || memoryThinking) {
            setMessages((prev) => {
              if (prev.length === 0) return prev;
              let lastIdx = -1;
              for (let i = prev.length - 1; i >= 0; i--) {
                if (prev[i].role === "assistant") {
                  lastIdx = i;
                  break;
                }
              }
              if (lastIdx === -1) return prev;
              return prev.map((m, i) => {
                if (i !== lastIdx) return m;
                // Merge fetch descriptions dari ref cache ke steps
                const stepsWithDesc = (memorySteps ?? m.searchSteps ?? []).map((step) => {
                  if (step.type !== "fetch" || step.description) return step;
                  const cached = fetchDescCacheRef.current.get(`${assistantId}:${step.query}`);
                  return cached ? { ...step, description: cached } : step;
                });
                return {
                  ...m,
                  searchSteps: stepsWithDesc,
                  thinking_duration_ms: memoryDuration,
                  thinking: m.thinking || memoryThinking,
                };
              });
            });
          }
        } else {
          setMessages((prev) =>
            prev.map((m) => m.id === assistantId ? { ...m, is_partial: partial, thinking_duration_ms: finalDuration } : m)
          );
        }
        setTimeout(() => { setStreaming(false); setSearchingQuery(null); }, 0);
      };

      const handleError = (msg: string) => {
        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, content: `Error: ${msg}` } : m)
        );
        setStreaming(false);
        setSearchingQuery(null);
      };

      const handleSessionId = (sid: string) => {
        if (!sessionIdRef.current) {
          updateSessionId(sid);
          options.onSessionCreated?.(sid);
        }
      };

      const handleMessageSaved = (_realId: number) => {};

      let newSessionId: string | null = null;

      const basePayload = {
        session_id: sessionId,
        model_id: options.modelId,
        messages: chatMessages,
        persona_id: options.personaId,
        think: options.think,
        search: options.search,
        parent_message_id: parentMessageId ?? null,
      };

      if (files && files.length > 0) {
        const formData = new FormData();
        formData.append("data", JSON.stringify(basePayload));
        files.forEach((f) => formData.append("files", f));
        newSessionId = await streamChatWithFile(formData, {
          ...options,
          messages: chatMessages,
          onChunk: handleChunk,
          onThinking: handleThinking,
          onSearching: handleSearching,
          onFetchingURL: handleFetchingURL,
          onFetchResult: handleFetchResult,
          onReasoning: handleReasoning,
          onBashStart: handleBashStart,
          onBashExec: handleBashExec,
          onSearchResult: handleSearchResult,
          onDone: handleDone,
          onError: handleError,
          onMessageSaved: handleMessageSaved,
          onSessionId: handleSessionId,
        }, abortRef.current.signal);
      } else {
        newSessionId = await streamChat({
          sessionId: sessionId ?? undefined,
          modelId: options.modelId,
          messages: chatMessages,
          personaId: options.personaId,
          think: options.think,
          search: options.search,
          parentMessageId,
          onChunk: handleChunk,
          onThinking: handleThinking,
          onSearching: handleSearching,
          onFetchingURL: handleFetchingURL,
          onFetchResult: handleFetchResult,
          onReasoning: handleReasoning,
          onBashStart: handleBashStart,
          onBashExec: handleBashExec,
          onSearchResult: handleSearchResult,
          onDone: handleDone,
          onError: handleError,
          onMessageSaved: handleMessageSaved,
          onSessionId: handleSessionId,
          signal: abortRef.current.signal,
        });
      }

      if (newSessionId && !sessionIdRef.current) {
        updateSessionId(newSessionId);
        options.onSessionCreated?.(newSessionId);
      }
      if (newSessionId) options.onTitleUpdate?.(newSessionId);
    },
    [streaming, sessionId, messages, options, updateSessionId, refetchSession]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setSearchingQuery(null);
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const lastIdx = prev.length - 1;
      const last = prev[lastIdx];
      if (last.role !== "assistant" || !last.content) return prev;
      return prev.map((m, i) => i === lastIdx ? { ...m, is_partial: true } : m);
    });
  }, []);

  const messagesWithPreviews = messages.map((m) => {
    if (m.role !== "user" || m.attachments) return m;
    const cached = attachmentCacheRef.current.get(m.id);
    if (!cached) return m;
    return { ...m, attachments: cached };
  });

  const editMessage = useCallback(
    async (messageId: number, newContent: string) => {
      if (streaming) return;
      const msg = messages.find((m) => m.id === messageId);
      if (!msg) return;
      const isSameContent = msg.content === newContent;
      if (!isSameContent && messageId < 1_000_000_000) {
        try { await fetch(`/api/chat/history/from/${messageId}`, { method: "DELETE" }); } catch {}
      }
      await sendMessage(newContent, undefined, messageId);
    },
    [streaming, messages, sendMessage]
  );

  const switchBranch = useCallback(
    async (messageId: number, _: number, direction: "prev" | "next") => {
      if (streaming) return;
      const msgIdx = messages.findIndex((m) => m.id === messageId);
      if (msgIdx === -1) return;
      const msg = messages[msgIdx];
      if (!msg.branches || msg.branches.length <= 1) return;
      const currentIdx = msg.branches.findIndex((b) => b.is_active);
      const targetIdx = direction === "next" ? currentIdx + 1 : currentIdx - 1;
      if (targetIdx < 0 || targetIdx >= msg.branches.length) return;
      const targetBranch = msg.branches[targetIdx];
      try {
        await fetch(`/api/branches/${targetBranch.id}/activate`, { method: "PATCH" });
      } catch { return; }
      const sid = sessionIdRef.current;
      if (sid) await refetchSession(sid);
    },
    [streaming, messages, refetchSession]
  );

  const continueGeneration = useCallback(
    async (messageId: number) => {
      if (streaming) return;
      const partialMsg = messages.find((m) => m.id === messageId);
      if (!partialMsg || partialMsg.role !== "assistant") return;
      const currentSessionId = sessionIdRef.current;
      if (!currentSessionId) return;

      setStreaming(true);
      abortRef.current = new AbortController();

      try {
        const res = await fetch("/api/chat/continue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: currentSessionId,
            message_id: messageId,
            model_id: options.modelId,
            persona_id: options.personaId,
            think: options.think,
            search: options.search,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) throw new Error("Failed");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === "content") {
                setMessages((prev) =>
                  prev.map((m) => m.id === messageId ? { ...m, content: m.content + event.content } : m)
                );
              } else if (event.type === "done") {
                await refetchSession(currentSessionId);
              }
            } catch {}
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Continue failed:", err);
      } finally {
        setTimeout(() => setStreaming(false), 0);
      }
    },
    [streaming, messages, options, refetchSession]
  );

  return {
    messages: messagesWithPreviews,
    streaming,
    searchingQuery,
    sessionId,
    sendMessage,
    stopStreaming,
    loadSession,
    resetChat,
    editMessage,
    switchBranch,
    continueGeneration,
  };
}