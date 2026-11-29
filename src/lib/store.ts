"use client";
import { useCallback, useEffect, useState } from "react";
import type { AppState } from "./types";

const KEY = "plantopost:v1";
const EMPTY: AppState = { weeks: {}, checkins: [] };

function read(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as AppState) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(s: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

let memory: AppState | null = null;
const listeners = new Set<(s: AppState) => void>();

export function getState(): AppState {
  memory ??= read();
  return memory;
}

export function setState(update: (s: AppState) => AppState) {
  memory = update(getState());
  write(memory);
  listeners.forEach((l) => l(memory!));
}

export function resetAll() {
  setState(() => EMPTY);
}

/** Returns [state, loaded]. `loaded` is false during the first server render. */
export function useAppState(): [AppState, boolean] {
  const [s, setS] = useState<AppState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setS(getState());
    setLoaded(true);
    listeners.add(setS);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return [s, loaded];
}

export function useApi() {
  return useCallback(async function call<T>(body: unknown): Promise<T> {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: "The server sent an unreadable reply." }));
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    return data as T;
  }, []);
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}
