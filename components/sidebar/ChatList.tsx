"use client";

import { Loader2 } from "lucide-react";
import { SessionItem } from "./SessionItem";
import { ChatSession } from "@/types";

interface ChatListProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  loading: boolean;
  onSelect: (sessionId: string) => void;
  onRename: (sessionId: string, title: string) => void;
  onDelete: (sessionId: string) => void;
  onPin: (sessionId: string) => void;
}

export function ChatList({
  sessions, activeSessionId, loading, onSelect, onRename, onDelete, onPin,
}: ChatListProps) {
  const pinned = sessions.filter((s) => s.is_pinned);
  const unpinned = sessions.filter((s) => !s.is_pinned);

  return (
    <div className="flex-1 overflow-y-auto space-y-0.5 pr-0.5">
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--muted)]" />
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-center text-xs text-[var(--muted)] py-8">No conversations yet</p>
      ) : (
        <>
          {pinned.length > 0 && (
            <div className="mb-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] px-3 py-1.5">Pinned</p>
              {pinned.map((s) => (
                <SessionItem key={s.session_id} session={s} active={s.session_id === activeSessionId}
                  onClick={() => onSelect(s.session_id)} onRename={(t) => onRename(s.session_id, t)}
                  onDelete={() => onDelete(s.session_id)} onPin={() => onPin(s.session_id)} />
              ))}
            </div>
          )}
          {unpinned.length > 0 && (
            <div>
              {pinned.length > 0 && (
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] px-3 py-1.5">All Chats</p>
              )}
              {unpinned.map((s) => (
                <SessionItem key={s.session_id} session={s} active={s.session_id === activeSessionId}
                  onClick={() => onSelect(s.session_id)} onRename={(t) => onRename(s.session_id, t)}
                  onDelete={() => onDelete(s.session_id)} onPin={() => onPin(s.session_id)} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}