import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export type Tab = "updates" | "participate" | "toloba" | "account";

export type RouteInfo = {
  tab: Tab;
  depth: number;
  parent?: { to: string; label: string };
  /** Full-screen task pages hide the tab bar, like a pushed view on iOS. */
  hideTabBar: boolean;
  refreshable: boolean;
};

export const TAB_ROOTS: Record<Tab, string> = {
  updates: "/announcements",
  participate: "/participate",
  toloba: "/toloba",
  account: "/account",
};

/** Admin lists and the back label their detail pages show. */
const ADMIN_SECTIONS: [string, string][] = [
  ["/admin/announcements", "Announcements"],
  ["/admin/surveys", "Surveys"],
  ["/admin/payments", "Payments"],
  ["/admin/members", "Members"],
  ["/admin/admins", "Admins"],
];

export function routeInfo(pathname: string): RouteInfo {
  const base = { hideTabBar: false, refreshable: false };
  const under = (prefix: string) => pathname.startsWith(`${prefix}/`);

  if (under("/surveys")) {
    return { ...base, tab: "participate", depth: 2, parent: { to: "/surveys", label: "Surveys" }, hideTabBar: true };
  }
  if (pathname === "/surveys") {
    return { ...base, tab: "participate", depth: 1, parent: { to: "/participate", label: "Participate" }, refreshable: true };
  }
  if (under("/hub")) {
    return { ...base, tab: "participate", depth: 2, parent: { to: "/hub", label: "Hub" }, hideTabBar: true };
  }
  if (pathname === "/hub") {
    return { ...base, tab: "participate", depth: 1, parent: { to: "/participate", label: "Participate" }, refreshable: true };
  }
  for (const [section, label] of ADMIN_SECTIONS) {
    if (under(section)) {
      return { ...base, tab: "participate", depth: 3, parent: { to: section, label }, hideTabBar: true };
    }
    if (pathname === section) {
      return { ...base, tab: "participate", depth: 2, parent: { to: "/admin", label: "Admin" }, refreshable: true };
    }
  }
  if (pathname === "/admin") {
    return { ...base, tab: "participate", depth: 1, parent: { to: "/participate", label: "Participate" } };
  }
  if (under("/hub-collections")) {
    return { ...base, tab: "participate", depth: 3, parent: { to: "/hub-collections", label: "Collections" }, hideTabBar: true };
  }
  if (pathname === "/hub-collections") {
    return { ...base, tab: "participate", depth: 2, parent: { to: "/admin", label: "Admin" }, refreshable: true };
  }
  if (pathname === "/participate") return { ...base, tab: "participate", depth: 0 };
  if (pathname.startsWith("/my-jamaat")) {
    return { ...base, tab: "toloba", depth: 1, parent: { to: "/toloba", label: "Toloba NA" }, refreshable: true };
  }
  if (pathname.startsWith("/jamaats")) {
    return { ...base, tab: "toloba", depth: 1, parent: { to: "/toloba", label: "Toloba NA" } };
  }
  if (pathname === "/toloba") return { ...base, tab: "toloba", depth: 0 };
  if (pathname === "/account") return { ...base, tab: "account", depth: 0 };
  return { ...base, tab: "updates", depth: 0, refreshable: pathname === "/announcements" };
}

/**
 * How the next location change was started. The layout reads this to pick a
 * transition: "back" slides the previous page in, "tab" and "swipe" show it
 * instantly (a swipe has already animated the old page away).
 */
export type NavIntent = "back" | "tab" | "swipe";
let pendingIntent: NavIntent | null = null;

export function setNavIntent(intent: NavIntent) {
  pendingIntent = intent;
}

export function peekNavIntent(): NavIntent | null {
  return pendingIntent;
}

export function takeNavIntent(): NavIntent | null {
  const intent = pendingIntent;
  pendingIntent = null;
  return intent;
}

/** Pathname of every history entry this session, indexed by React Router's `idx`. */
const pathsByIndex = new Map<number, string>();
const lastPathForTab = new Map<Tab, string>();
const scrollForPath = new Map<string, number>();

function historyIndex(): number {
  const idx = (window.history.state as { idx?: number } | null)?.idx;
  return typeof idx === "number" ? idx : 0;
}

export function recordLocation(pathname: string, search: string) {
  pathsByIndex.set(historyIndex(), pathname);
  lastPathForTab.set(routeInfo(pathname).tab, pathname + search);
}

export function tabTarget(tab: Tab): string {
  return lastPathForTab.get(tab) ?? TAB_ROOTS[tab];
}

export function saveScroll(pathname: string, y: number) {
  scrollForPath.set(pathname, y);
}

export function savedScroll(pathname: string): number {
  return scrollForPath.get(pathname) ?? 0;
}

/**
 * Go up one level. Pops history when the previous entry is the parent, so the
 * browser back button and this stay in step; otherwise replaces with the parent.
 */
export function useBack() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return useCallback(
    (intent: NavIntent = "back") => {
      const parent = routeInfo(pathname).parent;
      const target = parent?.to ?? TAB_ROOTS[routeInfo(pathname).tab];
      setNavIntent(intent);
      const idx = historyIndex();
      if (idx > 0 && pathsByIndex.get(idx - 1) === target) {
        navigate(-1);
      } else {
        navigate(target, { replace: true });
      }
    },
    [navigate, pathname],
  );
}
