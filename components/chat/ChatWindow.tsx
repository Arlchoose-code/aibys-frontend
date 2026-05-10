"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MessageBubble } from "./MessageBubble";
import { Sparkles, ArrowDown } from "lucide-react";
import { ChatHistory, SearchResult, SearchStep } from "@/types";
import { clsx } from "clsx";

interface ChatWindowProps {
  messages: ChatHistory[];
  streaming: boolean;
  searchingQuery: string | null;
  thinkMode: boolean;
  isGuest?: boolean;
  onRegenerate?: () => void;
  onEdit?: (messageId: number, newContent: string) => void;
  onContinue?: (messageId: number) => void;
  onSwitchBranch?: (messageId: number, branchId: number, direction: "prev" | "next") => void;
  onOpenThought?: (data: {
    thinkingDurationMs?: number;
    searchSteps?: SearchStep[];
    searchResults?: SearchResult[];
  }) => void;
}

const BOTTOM_THRESHOLD = 100;

export function ChatWindow({
  messages,
  streaming,
  searchingQuery,
  thinkMode,
  isGuest,
  onRegenerate,
  onEdit,
  onContinue,
  onSwitchBranch,
  onOpenThought,
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  const [showJumpToBottom, setShowJumpToBottom] = useState(false);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom <= BOTTOM_THRESHOLD;
    isAtBottomRef.current = atBottom;
    setShowJumpToBottom(!atBottom && messages.length > 0);
  }, [messages.length]);

  useEffect(() => {
    if (isAtBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, searchingQuery]);

  const prevMsgCountRef = useRef(messages.length);
  useEffect(() => {
    if (prevMsgCountRef.current === 0 && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
      isAtBottomRef.current = true;
      setShowJumpToBottom(false);
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length]);

  const jumpToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    isAtBottomRef.current = true;
    setShowJumpToBottom(false);
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-[var(--foreground)]" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">How can I help you today?</h2>
          <p className="text-sm text-[var(--muted)] mt-1">Start a conversation or pick a previous session</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="absolute inset-0 overflow-y-auto px-4 py-6"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, i) => {
            const isLastMsg = i === messages.length - 1;
            return (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLast={isLastMsg}
                isGuest={isGuest}
                streaming={streaming && isLastMsg}
                currentSearchQuery={isLastMsg ? searchingQuery : null}
                onRegenerate={isLastMsg && msg.role === "assistant" ? onRegenerate : undefined}
                onEdit={onEdit}
                onContinue={onContinue}
                onSwitchBranch={onSwitchBranch}
                onOpenThought={onOpenThought}
              />
            );
          })}

          <div ref={bottomRef} />
        </div>
      </div>

      <button
        onClick={jumpToBottom}
        aria-label="Jump to latest message"
        className={clsx(
          "absolute bottom-4 left-1/2 -translate-x-1/2 z-10",
          "flex items-center gap-1.5 px-3 py-1.5 rounded-full",
          "bg-[var(--foreground)] text-[var(--background)] shadow-lg",
          "text-xs font-medium transition-all duration-200",
          "hover:opacity-90 active:scale-95",
          showJumpToBottom
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-2 pointer-events-none"
        )}
      >
        <ArrowDown className="w-3.5 h-3.5" />
        <span>Jump to bottom</span>
      </button>
    </div>
  );
}