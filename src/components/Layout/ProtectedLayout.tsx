import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import SideNav from "./SideNav";
import BottomNav from "./BottomNav";
import { useEdgeSwipeBack, usePullToRefresh } from "./gestures";
import {
  peekNavIntent,
  recordLocation,
  routeInfo,
  saveScroll,
  savedScroll,
  takeNavIntent,
  useBack,
  type NavIntent,
} from "../../lib/navigation";
import { installedApp } from "../../lib/device";

function transitionFor(intent: NavIntent | null, type: string, fromDepth: number, toDepth: number) {
  if (intent === "back") return "route-pop";
  if (intent) return "";
  // A browser back gesture has already shown the previous page; animating again would flicker.
  if (type === "PUSH" && toDepth > fromDepth) return "route-push";
  return "";
}

/** Scroll to `y`, retrying while the page is still loading and too short to reach it. */
function restoreScroll(y: number) {
  window.scrollTo(0, y);
  if (y <= 0) return;
  let frames = 0;
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
  };
  window.addEventListener("touchstart", cancel, { once: true, passive: true });
  window.addEventListener("wheel", cancel, { once: true, passive: true });
  const step = () => {
    if (cancelled || frames++ > 90 || Math.abs(window.scrollY - y) < 2) {
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("wheel", cancel);
      return;
    }
    window.scrollTo(0, y);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const ProtectedLayout: React.FC = () => {
  const { member, isLoading } = useAuth();
  const location = useLocation();
  const navigationType = useNavigationType();
  const info = routeInfo(location.pathname);
  const back = useBack();
  const pageRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef(location.pathname);
  const [refreshKey, setRefreshKey] = useState(0);
  const [standalone] = useState(installedApp);

  const [nav, setNav] = useState({ key: location.key, depth: info.depth, className: "" });
  if (nav.key !== location.key) {
    setNav({
      key: location.key,
      depth: info.depth,
      className: transitionFor(peekNavIntent(), navigationType, nav.depth, info.depth),
    });
  }

  useLayoutEffect(() => {
    const intent = takeNavIntent();
    const page = pageRef.current;
    if (page) {
      page.style.transition = "";
      page.style.transform = "";
    }
    pathRef.current = location.pathname;
    recordLocation(location.pathname, location.search);
    const restore = navigationType === "POP" || intent !== null;
    restoreScroll(restore ? savedScroll(location.pathname) : 0);
    // Only location changes should move the scroll position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  useEffect(() => {
    const onScroll = () => saveScroll(pathRef.current, window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const refresh = () => {
    setNav((current) => ({ ...current, className: "" }));
    setRefreshKey((key) => key + 1);
  };

  useEdgeSwipeBack(pageRef, standalone && info.depth > 0, () => back("swipe"));
  usePullToRefresh(pageRef, indicatorRef, info.refreshable, refresh);

  if (isLoading) {
    return (
      <div className="loading-screen" style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg)',
        color: 'var(--brand)'
      }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!member) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <SideNav />
      <main className="main-content">
        <div ref={indicatorRef} className="ptr-indicator" aria-hidden="true">
          <span className="ptr-spinner" />
        </div>
        <div ref={pageRef} className="route-page">
          <div key={`${location.pathname}:${refreshKey}`} className={nav.className || undefined}>
            <Outlet />
          </div>
        </div>
      </main>
      <BottomNav />

      <style>{`
        .app-layout {
          min-height: 100vh;
          min-height: 100dvh;
          background-color: var(--bg);
        }

        .main-content {
          margin-left: var(--nav-width);
          min-height: 100vh;
          min-height: 100dvh;
          overflow-x: clip;
        }

        .route-page {
          min-height: 100vh;
          min-height: 100dvh;
          background-color: var(--bg);
        }

        .ptr-indicator {
          position: fixed;
          top: var(--navbar-height);
          left: calc(var(--nav-width) + 50% - var(--nav-width) / 2 - 12px);
          width: 24px;
          height: 24px;
          z-index: 90;
          opacity: 0;
          pointer-events: none;
          transform: translateY(-40px);
        }

        .ptr-spinner {
          display: block;
          width: 24px;
          height: 24px;
          border: 2px solid var(--border);
          border-top-color: var(--ink-muted);
          border-radius: 50%;
        }

        .ptr-indicator.is-refreshing .ptr-spinner {
          animation: spin 0.65s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ProtectedLayout;
