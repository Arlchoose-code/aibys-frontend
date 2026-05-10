"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { sessionsApi } from "@/lib/api";
import { ChatSession } from "@/types";
import { getGuestSessionIds, removeGuestSessionId } from "@/lib/guestSessions";

export function useSessions() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const isGuestRef = useRef(false);
  // Cache all guest sessions so search filters locally without hitting backend
  const guestCacheRef = useRef<ChatSession[]>([]);

  const fetchSessions = useCallback(async () => {
    setLoading(true);

    if (!isGuestRef.current) {
      try {
        const res = await sessionsApi.getAll(1, "");
        const list = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
        setSessions(list);
        setLoading(false);
        return;
      } catch (err: any) {
        if (err?.status !== 401) {
          setLoading(false);
          return;
        }
        isGuestRef.current = true;
      }
    }

    // Guest: fetch from backend once, cache locally
    const ids = getGuestSessionIds();
    if (ids.length === 0) {
      guestCacheRef.current = [];
      setSessions([]);
      setLoading(false);
      return;
    }

    const results = await Promise.allSettled(
      ids.map((id) => sessionsApi.getDetail(id))
    );

    const loaded: ChatSession[] = [];
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (r.status === "fulfilled") {
        const s: ChatSession = r.value.data?.session;
        if (s) loaded.push(s);
      } else {
        removeGuestSessionId(ids[i]);
      }
    }

    loaded.sort(
      (a, b) =>
        new Date(b.updated_at ?? b.created_at).getTime() -
        new Date(a.updated_at ?? a.created_at).getTime()
    );

    guestCacheRef.current = loaded;
    setSessions(loaded);
    setLoading(false);
  // intentionally no deps — should only run when explicitly called or on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run once on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Search: logged-in → re-fetch backend with search param
  //         guest     → filter cache client-side, no backend call
  useEffect(() => {
    if (isGuestRef.current) {
      const filtered = search
        ? guestCacheRef.current.filter((s) =>
            s.title?.toLowerCase().includes(search.toLowerCase())
          )
        : guestCacheRef.current;
      setSessions([...filtered]);
    }
  }, [search]);

  const deleteSession = async (sessionId: string) => {
    if (!isGuestRef.current) {
      await sessionsApi.delete(sessionId);
    }
    removeGuestSessionId(sessionId);
    guestCacheRef.current = guestCacheRef.current.filter(
      (s) => s.session_id !== sessionId
    );
    setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
  };

  const renameSession = async (sessionId: string, title: string) => {
    if (!isGuestRef.current) {
      await sessionsApi.rename(sessionId, title);
    }
    setSessions((prev) =>
      prev.map((s) => (s.session_id === sessionId ? { ...s, title } : s))
    );
  };

  const pinSession = async (sessionId: string) => {
    if (!isGuestRef.current) {
      await sessionsApi.pin(sessionId);
    }
    setSessions((prev) =>
      prev.map((s) =>
        s.session_id === sessionId ? { ...s, is_pinned: !s.is_pinned } : s
      )
    );
  };

  const updateSessionTitle = (sessionId: string, title: string) => {
    guestCacheRef.current = guestCacheRef.current.map((s) =>
      s.session_id === sessionId ? { ...s, title } : s
    );
    setSessions((prev) =>
      prev.map((s) => (s.session_id === sessionId ? { ...s, title } : s))
    );
  };

  const addSessionToList = (session: ChatSession) => {
    guestCacheRef.current = [
      session,
      ...guestCacheRef.current.filter(
        (s) => s.session_id !== session.session_id
      ),
    ];
    setSessions((prev) => {
      if (prev.find((s) => s.session_id === session.session_id)) return prev;
      return [session, ...prev];
    });
  };

  const resetGuestFlag = useCallback(() => {
    isGuestRef.current = false;
    fetchSessions();
  }, [fetchSessions]);

  return {
    sessions,
    loading,
    search,
    setSearch,
    fetchSessions,
    deleteSession,
    renameSession,
    pinSession,
    updateSessionTitle,
    addSessionToList,
    resetGuestFlag,
  };
}