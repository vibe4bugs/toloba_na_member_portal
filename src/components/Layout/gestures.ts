import { useEffect, useRef, type RefObject } from "react";
import { haptic } from "../../lib/haptics";

const EDGE = 24;

function blocked() {
  return document.documentElement.classList.contains("sheet-open");
}

/**
 * Drag from the left edge to go back. Only for the installed app: Safari and
 * Android already own this gesture in the browser.
 */
export function useEdgeSwipeBack(
  pageRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  onBack: () => void,
) {
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  });

  useEffect(() => {
    if (!enabled) return;
    let start: { x: number; y: number; time: number } | null = null;
    let tracking = false;
    let dx = 0;

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (event.touches.length !== 1 || touch.clientX > EDGE || blocked()) return;
      start = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
      tracking = false;
      dx = 0;
    };

    const onMove = (event: TouchEvent) => {
      const page = pageRef.current;
      if (!start || !page) return;
      const touch = event.touches[0];
      dx = Math.max(0, touch.clientX - start.x);
      const dy = touch.clientY - start.y;
      if (!tracking) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > dx) {
          start = null;
          return;
        }
        if (dx < 8) return;
        tracking = true;
        page.style.transition = "none";
      }
      event.preventDefault();
      page.style.transform = `translateX(${dx}px)`;
    };

    const onEnd = (event: TouchEvent) => {
      const page = pageRef.current;
      const began = start;
      start = null;
      if (!began || !tracking || !page) return;
      tracking = false;
      const width = window.innerWidth;
      const velocity = dx / Math.max(1, event.timeStamp - began.time);
      if (dx > width * 0.35 || (dx > 40 && velocity > 0.5)) {
        haptic();
        page.style.transition = "transform 200ms ease-out";
        page.style.transform = `translateX(${width}px)`;
        window.setTimeout(() => onBackRef.current(), 200);
        return;
      }
      page.style.transition = "transform 300ms var(--ease-ios)";
      page.style.transform = "translateX(0)";
      window.setTimeout(() => {
        page.style.transition = "";
        page.style.transform = "";
      }, 300);
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
    document.addEventListener("touchcancel", onEnd);
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
    };
  }, [enabled, pageRef]);
}

const THRESHOLD = 64;
const HOLD = 52;
const MAX = 112;
const MIN_SPIN = 700;

/** Pull down at the top of a list page to reload its data. */
export function usePullToRefresh(
  pageRef: RefObject<HTMLElement | null>,
  indicatorRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  onRefresh: () => void,
) {
  const onRefreshRef = useRef(onRefresh);
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  });

  useEffect(() => {
    if (!enabled) return;
    let start: { x: number; y: number } | null = null;
    let pulling = false;
    let armed = false;
    let refreshing = false;
    let distance = 0;

    const paint = (value: number, animate: boolean) => {
      const page = pageRef.current;
      const indicator = indicatorRef.current;
      if (!page || !indicator) return;
      const transition = animate ? "transform 320ms var(--ease-ios), opacity 200ms ease" : "none";
      page.style.transition = transition;
      indicator.style.transition = transition;
      page.style.transform = value > 0 ? `translateY(${value}px)` : "";
      indicator.style.opacity = String(Math.min(1, value / THRESHOLD));
      indicator.style.transform = `translateY(${value - 40}px) rotate(${value * 4}deg)`;
    };

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (refreshing || event.touches.length !== 1 || window.scrollY > 0) return;
      if (touch.clientX <= EDGE || blocked()) return;
      start = { x: touch.clientX, y: touch.clientY };
      pulling = false;
      armed = false;
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      const dy = touch.clientY - start.y;
      const dx = touch.clientX - start.x;
      if (!pulling) {
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy) || window.scrollY > 0) {
          start = null;
          return;
        }
        if (dy < 8) return;
        pulling = true;
      }
      event.preventDefault();
      distance = Math.min(MAX, (dy - 8) * 0.5);
      paint(distance, false);
      if (!armed && distance >= THRESHOLD) {
        armed = true;
        haptic();
      } else if (armed && distance < THRESHOLD) {
        armed = false;
      }
    };

    const onEnd = () => {
      const wasPulling = pulling;
      start = null;
      pulling = false;
      if (!wasPulling) return;
      if (!armed) {
        paint(0, true);
        return;
      }
      refreshing = true;
      indicatorRef.current?.classList.add("is-refreshing");
      paint(HOLD, true);
      window.setTimeout(() => {
        onRefreshRef.current();
        paint(0, true);
        indicatorRef.current?.classList.remove("is-refreshing");
        refreshing = false;
      }, MIN_SPIN);
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
    document.addEventListener("touchcancel", onEnd);
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
      paint(0, false);
    };
  }, [enabled, pageRef, indicatorRef]);
}
