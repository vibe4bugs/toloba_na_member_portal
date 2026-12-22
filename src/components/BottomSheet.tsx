import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { haptic } from "../lib/haptics";

type BottomSheetProps = {
  labelledBy: string;
  onClose: () => void;
  /** Pass a function to close with the exit animation from inside the sheet. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
};

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 0.5;

const BottomSheet: React.FC<BottomSheetProps> = ({ labelledBy, onClose, children }) => {
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startTime: number; dy: number } | null>(null);

  const close = useCallback(() => setClosing(true), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("sheet-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("sheet-open");
    };
  }, [close]);

  const onTouchStart = (event: React.TouchEvent) => {
    const panel = panelRef.current;
    if (!panel || panel.scrollTop > 0 || closing) return;
    drag.current = { startY: event.touches[0].clientY, startTime: event.timeStamp, dy: 0 };
    panel.style.transition = "none";
  };

  const onTouchMove = (event: React.TouchEvent) => {
    const panel = panelRef.current;
    if (!drag.current || !panel) return;
    const dy = Math.max(0, event.touches[0].clientY - drag.current.startY);
    drag.current.dy = dy;
    panel.style.transform = dy > 0 ? `translateY(${dy}px)` : "";
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const panel = panelRef.current;
    const state = drag.current;
    drag.current = null;
    if (!state || !panel) return;
    const velocity = state.dy / Math.max(1, event.timeStamp - state.startTime);
    if (state.dy > DISMISS_DISTANCE || (state.dy > 24 && velocity > DISMISS_VELOCITY)) {
      haptic();
      panel.style.setProperty("--sheet-drag", `${state.dy}px`);
      panel.style.transform = "";
      close();
      return;
    }
    panel.style.transition = "transform 280ms var(--ease-ios)";
    panel.style.transform = "";
  };

  return createPortal(
    <div
      className={`sheet-backdrop ${closing ? "is-closing" : ""}`}
      role="presentation"
      onClick={close}
    >
      <div
        ref={panelRef}
        className={`sheet-panel ${closing ? "is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event) => event.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) onClose();
        }}
      >
        <span className="sheet-grabber" aria-hidden="true" />
        {typeof children === "function" ? children(close) : children}
      </div>
      <style>{`
        .sheet-open,
        .sheet-open body {
          overflow: hidden;
        }

        .sheet-backdrop {
          position: fixed;
          inset: 0;
          z-index: 400;
          background: rgba(9, 9, 11, 0.4);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          animation: sheetFadeIn 240ms ease-out;
        }

        .sheet-backdrop.is-closing {
          animation: sheetFadeOut 240ms ease-in forwards;
        }

        .sheet-panel {
          position: relative;
          width: 100%;
          max-height: calc(100dvh - 48px - env(safe-area-inset-top, 0px));
          overflow-y: auto;
          overscroll-behavior: contain;
          background: var(--surface);
          border: 1px solid var(--border);
          border-bottom: none;
          border-radius: 16px 16px 0 0;
          padding: 24px 16px calc(24px + env(safe-area-inset-bottom, 0px));
          animation: sheetUp 380ms var(--ease-ios);
        }

        .sheet-panel.is-closing {
          animation: sheetDown 260ms ease-in forwards;
        }

        .sheet-grabber {
          position: absolute;
          top: 8px;
          left: 50%;
          width: 36px;
          height: 4px;
          margin-left: -18px;
          border-radius: 999px;
          background: var(--border);
        }

        .sheet-panel h2 {
          font-size: 20px;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }

        .sheet-panel > p,
        .sheet-panel > ol {
          margin: 0 0 16px;
          color: var(--ink-secondary);
          font-size: 15px;
          line-height: 1.45;
        }

        .sheet-panel .btn + .btn {
          margin-top: 8px;
        }

        @keyframes sheetUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }

        @keyframes sheetDown {
          from { transform: translateY(var(--sheet-drag, 0px)); }
          to { transform: translateY(100%); }
        }

        @keyframes sheetFadeIn {
          from { background: rgba(9, 9, 11, 0); }
        }

        @keyframes sheetFadeOut {
          to { background: rgba(9, 9, 11, 0); }
        }

        @keyframes dialogIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes dialogOut {
          to { opacity: 0; transform: translateY(8px); }
        }

        @media (min-width: 768px) {
          .sheet-backdrop {
            align-items: center;
            padding: 24px;
          }

          .sheet-panel {
            max-width: 420px;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 32px 24px;
            animation: dialogIn 200ms ease-out;
          }

          .sheet-panel.is-closing {
            animation: dialogOut 160ms ease-in forwards;
          }

          .sheet-grabber {
            display: none;
          }
        }
      `}</style>
    </div>,
    document.body,
  );
};

export default BottomSheet;
