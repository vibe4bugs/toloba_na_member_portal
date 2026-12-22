import React, { useEffect, useRef, useState } from "react";
import { haptic } from "../lib/haptics";

type SwipeRowProps = {
  actionLabel: string;
  onAction: () => void;
  className?: string;
  children: React.ReactNode;
};

const ACTION_WIDTH = 88;

/** Swipe left to reveal one action; a long swipe runs it straight away. */
const SwipeRow: React.FC<SwipeRowProps> = ({ actionLabel, onAction, className, children }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const drag = useRef<{ x: number; y: number; base: number; dx: number; horizontal: boolean | null } | null>(null);
  const suppressClick = useRef(false);

  const settle = (offset: number) => {
    const content = contentRef.current;
    if (!content) return;
    content.style.transition = "transform 300ms var(--ease-ios)";
    content.style.transform = offset ? `translateX(${offset}px)` : "";
  };

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: TouchEvent | MouseEvent) => {
      if (rowRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      settle(0);
    };
    document.addEventListener("touchstart", closeOnOutside, { passive: true });
    document.addEventListener("mousedown", closeOnOutside);
    return () => {
      document.removeEventListener("touchstart", closeOnOutside);
      document.removeEventListener("mousedown", closeOnOutside);
    };
  }, [open]);

  const run = () => {
    haptic("medium");
    setOpen(false);
    settle(0);
    onAction();
  };

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    drag.current = {
      x: touch.clientX,
      y: touch.clientY,
      base: open ? -ACTION_WIDTH : 0,
      dx: 0,
      horizontal: null,
    };
  };

  const onTouchMove = (event: React.TouchEvent) => {
    const state = drag.current;
    const content = contentRef.current;
    if (!state || !content) return;
    const touch = event.touches[0];
    const dx = touch.clientX - state.x;
    const dy = touch.clientY - state.y;
    if (state.horizontal === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      state.horizontal = Math.abs(dx) > Math.abs(dy);
      if (state.horizontal) content.style.transition = "none";
    }
    if (!state.horizontal) return;
    let offset = Math.min(0, state.base + dx);
    const width = rowRef.current?.offsetWidth ?? 320;
    if (offset < -ACTION_WIDTH) offset = -ACTION_WIDTH + (offset + ACTION_WIDTH) * 0.6;
    offset = Math.max(offset, -width);
    state.dx = offset;
    content.style.transform = `translateX(${offset}px)`;
  };

  const onTouchEnd = () => {
    const state = drag.current;
    drag.current = null;
    if (!state?.horizontal) return;
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    const width = rowRef.current?.offsetWidth ?? 320;
    if (state.dx < -width * 0.55) {
      run();
      return;
    }
    const shouldOpen = state.dx < -ACTION_WIDTH / 2;
    setOpen(shouldOpen);
    settle(shouldOpen ? -ACTION_WIDTH : 0);
  };

  return (
    <div ref={rowRef} className={`swipe-row ${className ?? ""}`}>
      <button
        type="button"
        className="swipe-row-action"
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onClick={run}
      >
        {actionLabel}
      </button>
      <div
        ref={contentRef}
        className="swipe-row-content"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        onClickCapture={(event) => {
          if (suppressClick.current || open) {
            event.preventDefault();
            event.stopPropagation();
            if (open) {
              setOpen(false);
              settle(0);
            }
          }
        }}
      >
        {children}
      </div>
      <style>{`
        .swipe-row {
          position: relative;
          overflow: hidden;
          touch-action: pan-y;
        }

        .swipe-row-action {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: ${ACTION_WIDTH}px;
          border: none;
          background: var(--ink);
          color: var(--bg);
          font: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          -webkit-user-select: none;
          user-select: none;
        }

        .swipe-row-content {
          position: relative;
          background: var(--surface);
          will-change: transform;
        }
      `}</style>
    </div>
  );
};

export default SwipeRow;
