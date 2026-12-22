import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { routeInfo, useBack } from "../../lib/navigation";

type NavBarProps = {
  title: string;
  /** Hide the title until the large title scrolls away. Defaults to shown. */
  titleVisible?: boolean;
  /** Large-title pages only need the bar on phones; desktop has its own header. */
  phoneOnly?: boolean;
  trailing?: React.ReactNode;
};

function useScrolled() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 0);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return scrolled;
}

const NavBar: React.FC<NavBarProps> = ({ title, titleVisible = true, phoneOnly = false, trailing }) => {
  const { pathname } = useLocation();
  const parent = routeInfo(pathname).parent;
  const back = useBack();
  const scrolled = useScrolled();
  const solid = phoneOnly ? titleVisible : scrolled;
  // Equal side columns keep the title centered; size them to fit the back label.
  const side = parent ? `min(42%, ${Math.round(parent.label.length * 9.5 + 36)}px)` : "56px";

  return (
    <header
      className={`nav-bar ${solid ? "is-solid" : ""} ${phoneOnly ? "nav-bar--phone" : ""}`}
      style={{ "--nav-side": side } as React.CSSProperties}
    >
      <div className="nav-bar-inner">
        <div className="nav-bar-side">
          {parent && (
            <button type="button" className="nav-bar-back" onClick={() => back()}>
              <ChevronLeft size={28} strokeWidth={2} aria-hidden="true" />
              <span>{parent.label}</span>
            </button>
          )}
        </div>
        <div className={`nav-bar-title ${titleVisible ? "is-visible" : ""}`} aria-hidden={!titleVisible}>
          {title}
        </div>
        <div className="nav-bar-side nav-bar-side--end">{trailing}</div>
      </div>
      <style>{`
        .nav-bar {
          position: fixed;
          top: 0;
          left: var(--nav-width);
          right: 0;
          z-index: 100;
          padding-top: env(safe-area-inset-top, 0px);
          border-bottom: 1px solid transparent;
          transition: background-color 200ms ease, border-color 200ms ease;
          -webkit-user-select: none;
          user-select: none;
        }

        .nav-bar.is-solid {
          background: var(--bar-bg);
          border-bottom-color: var(--border);
          -webkit-backdrop-filter: saturate(180%) blur(20px);
          backdrop-filter: saturate(180%) blur(20px);
        }

        .nav-bar-inner {
          max-width: 640px;
          margin: 0 auto;
          height: calc(var(--navbar-height) - env(safe-area-inset-top, 0px));
          display: grid;
          grid-template-columns: var(--nav-side) minmax(0, 1fr) var(--nav-side);
          align-items: center;
          padding: 0 8px;
        }

        .nav-bar-side {
          display: flex;
          align-items: center;
          min-width: 0;
        }

        .nav-bar-side--end {
          justify-content: flex-end;
        }

        .nav-bar-back {
          display: flex;
          align-items: center;
          min-width: 0;
          min-height: 44px;
          padding: 0;
          background: none;
          border: none;
          color: var(--ink);
          font: inherit;
          font-size: 17px;
          cursor: pointer;
          transition: opacity 200ms ease;
        }

        .nav-bar-back:active {
          opacity: 0.4;
          transition: none;
        }

        .nav-bar-back svg {
          flex-shrink: 0;
          margin-right: -2px;
        }

        .nav-bar-back span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .nav-bar-title {
          text-align: center;
          font-size: 17px;
          font-weight: 600;
          letter-spacing: -0.03em;
          color: var(--ink);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          opacity: 0;
          transition: opacity 200ms ease;
        }

        .nav-bar-title.is-visible {
          opacity: 1;
        }

        @media (min-width: 768px) {
          .nav-bar--phone {
            display: none;
          }

          .nav-bar-inner {
            padding: 0 12px;
          }
        }
      `}</style>
    </header>
  );
};

export default NavBar;
