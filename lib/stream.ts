import { SSEEvent, SearchResult } from "@/types";

interface StreamOptions {
  sessionId?: string;
  modelId: number;
  messages: { role: string; content: string; images?: string[] }[];
  personaId?: number;
  think?: boolean;
  search?: boolean;
  parentMessageId?: number;
  onChunk: (chunk: string) => void;
  onThinking?: (chunk: string) => void;
  onSearching?: (query: string) => void;
  onFetchingURL?: (url: string) => void;
  onFetchResult?: (url: string, preview: string) => void;
  onReasoning?: (text: string) => void;
  onBashStart?: (command: string) => void;
  onBashExec?: (command: string, output: string) => void;
  onSearchResult?: (results: SearchResult[]) => void;
  onDone: (partial: boolean) => void;
  onError?: (message: string) => void;
  onMessageSaved?: (messageId: number, branchId?: number, userMessageId?: number) => void;
  onSessionId?: (sessionId: string) => void;
  signal?: AbortSignal;
}

async function readSSEStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  options: Pick<StreamOptions, "onChunk" | "onThinking" | "onSearching" | "onFetchingURL" | "onFetchResult" | "onReasoning" | "onBashStart" | "onBashExec" | "onSearchResult" | "onDone" | "onError" | "onMessageSaved">
): Promise<void> {
  const decoder = new TextDecoder();
  let buffer = "";
  let doneReceived = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    const contentLines: string[] = [];
    const doneLines: string[] = [];

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6).trim();
      if (!raw) continue;

      try {
        const event: SSEEvent = JSON.parse(raw);
        if (event.type === "done") {
          doneLines.push(raw);
        } else {
          contentLines.push(raw);
        }
      } catch {}
    }

    for (const raw of contentLines) {
      try {
        const event: SSEEvent = JSON.parse(raw);
        switch (event.type) {
          case "content":
            if (event.content) options.onChunk(event.content);
            break;
          case "thinking":
            if (event.content) options.onThinking?.(event.content);
            break;
          case "searching":
            if (event.query) options.onSearching?.(event.query);
            break;
          case "fetching_url":
            if (event.query) options.onFetchingURL?.(event.query);
            break;
          case "fetch_result":
            if (event.query && event.content != null) options.onFetchResult?.(event.query, event.content);
            break;
          case "reasoning":
            if (event.content) options.onReasoning?.(event.content);
            break;
          case "bash_start":
            if (event.query != null) options.onBashStart?.(event.query);
            break;
          case "bash_exec":
            if (event.query != null && event.content != null) options.onBashExec?.(event.query, event.content);
            break;
          case "search_result":
            if (event.results) options.onSearchResult?.(event.results);
            break;
          case "message_saved":
            if (event.message_id) options.onMessageSaved?.(event.message_id, event.branch_id, event.user_message_id);
            break;
          case "error":
            options.onError?.(event.message ?? "Something went wrong");
            break;
        }
      } catch {}
    }

    for (const raw of doneLines) {
      try {
        const event: SSEEvent = JSON.parse(raw);
        if (event.type === "done" && !doneReceived) {
          doneReceived = true;
          await Promise.resolve();
          options.onDone(event.partial ?? false);
        }
      } catch {}
    }
  }
}

export async function streamChat(options: StreamOptions): Promise<string | null> {
  const {
    sessionId, modelId, messages, personaId, think = false, search = false,
    parentMessageId, onChunk, onThinking, onSearching, onFetchingURL, onFetchResult, onReasoning,
    onBashStart, onBashExec, onSearchResult, onDone, onError, onMessageSaved, onSessionId, signal,
  } = options;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        model_id: modelId,
        messages,
        persona_id: personaId,
        think,
        search,
        parent_message_id: parentMessageId ?? null,
      }),
      signal,
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      onError?.(data.error || data.message || `Server error ${res.status}`);
      return null;
    }

    const newSessionId = res.headers.get("X-Session-ID");
    if (newSessionId) onSessionId?.(newSessionId);

    const reader = res.body?.getReader();
    if (!reader) return null;

    await readSSEStream(reader, { onChunk, onThinking, onSearching, onFetchingURL, onFetchResult, onReasoning, onBashStart, onBashExec, onSearchResult, onDone, onError, onMessageSaved });
    return newSessionId;
  } catch (err: any) {
    if (err.name === "AbortError") return null;
    onError?.(err.message ?? "Something went wrong");
    return null;
  }
}

export async function streamChatWithFile(
  formData: FormData,
  options: Omit<StreamOptions, "messages"> & { messages: any[] },
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const res = await fetch("/api/chat/upload", {
      method: "POST",
      body: formData,
      signal,
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      options.onError?.(data.error || data.message || `Server error ${res.status}`);
      return null;
    }

    const newSessionId = res.headers.get("X-Session-ID");
    if (newSessionId) options.onSessionId?.(newSessionId);

    const reader = res.body?.getReader();
    if (!reader) return null;

    await readSSEStream(reader, {
      onChunk: options.onChunk,
      onThinking: options.onThinking,
      onSearching: options.onSearching,
      onFetchingURL: options.onFetchingURL,
      onFetchResult: options.onFetchResult,
      onReasoning: options.onReasoning,
      onBashStart: options.onBashStart,
      onBashExec: options.onBashExec,
      onSearchResult: options.onSearchResult,
      onDone: options.onDone,
      onError: options.onError,
      onMessageSaved: options.onMessageSaved,
    });
    return newSessionId;
  } catch (err: any) {
    if (err.name === "AbortError") return null;
    options.onError?.(err.message ?? "Something went wrong");
    return null;
  }
}