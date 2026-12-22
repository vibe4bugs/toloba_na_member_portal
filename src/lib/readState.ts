import { useCallback, useEffect, useSyncExternalStore } from "react";

const KEY = "toloba.readAnnouncements";
const listeners = new Set<() => void>();
let cache: Set<string> | null | undefined;

/** `null` means this device has never stored read state. */
function load(): Set<string> | null {
  if (cache !== undefined) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? new Set(JSON.parse(raw) as string[]) : null;
  } catch {
    cache = null;
  }
  return cache;
}

function save(next: Set<string>) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    // Private mode or full storage: keep the in-memory state for this session.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Read state for announcements, kept on this device. The first time it runs,
 * everything already posted counts as read so only new posts show as unread.
 */
export function useReadAnnouncements(ids: string[] | undefined) {
  const read = useSyncExternalStore(subscribe, load, load);
  const seed = read === null && ids !== undefined ? ids : null;

  useEffect(() => {
    if (seed && load() === null) save(new Set(seed));
  }, [seed]);

  const isRead = useCallback((id: string) => read?.has(id) ?? true, [read]);

  const setRead = useCallback((id: string, value: boolean) => {
    const next = new Set(load() ?? []);
    if (value) next.add(id);
    else next.delete(id);
    save(next);
  }, []);

  return { isRead, setRead };
}
