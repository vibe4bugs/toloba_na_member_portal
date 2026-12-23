import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";

/** Shows a short confirmation ("Saved.") that clears itself. */
export function useFlash(ms = 2000) {
  const [flash, setFlash] = useState<string | null>(null);
  const show = useCallback(
    (text: string) => {
      setFlash(text);
      window.setTimeout(() => setFlash(null), ms);
    },
    [ms],
  );
  return [flash, show] as const;
}

/** Tab state kept in `?tab=` so a refresh or back swipe lands on the same tab. */
export function useTab<T extends string>(tabs: readonly T[], fallback: T) {
  const [search, setSearch] = useSearchParams();
  const raw = search.get("tab");
  const tab = tabs.includes(raw as T) ? (raw as T) : fallback;
  const setTab = useCallback(
    (next: T) => {
      const params = new URLSearchParams(search);
      params.set("tab", next);
      setSearch(params, { replace: true });
    },
    [search, setSearch],
  );
  return [tab, setTab] as const;
}

export function when(ts: number) {
  return new Date(ts).toLocaleString();
}

export function money(n: number, currency = "USD") {
  return n.toLocaleString("en-US", { style: "currency", currency });
}
