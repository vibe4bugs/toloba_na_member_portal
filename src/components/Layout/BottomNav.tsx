import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, LayoutGrid, User, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TAB_ROOTS, routeInfo, setNavIntent, tabTarget, type Tab } from "../../lib/navigation";
import { haptic } from "../../lib/haptics";

const TABS: { tab: Tab; label: string; icon: LucideIcon }[] = [
  { tab: "updates", label: "Updates", icon: Bell },
  { tab: "participate", label: "Participate", icon: LayoutGrid },
  { tab: "toloba", label: "Toloba NA", icon: Users },
  { tab: "account", label: "Account", icon: User },
];

const BottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = routeInfo(pathname);

  if (current.hideTabBar) return null;

  const onTab = (event: React.MouseEvent, tab: Tab) => {
    haptic();
    if (tab !== current.tab) {
      setNavIntent("tab");
      return;
    }
    event.preventDefault();
    if (current.depth > 0) {
      setNavIntent("back");
      navigate(TAB_ROOTS[tab]);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav className="bottom-nav" aria-label="Primary">
      {TABS.map(({ tab, label, icon: Icon }) => {
        const active = tab === current.tab;
        return (
          <Link
            key={tab}
            to={active ? TAB_ROOTS[tab] : tabTarget(tab)}
            className={`tab-item ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={(event) => onTab(event, tab)}
          >
            <Icon
              size={24}
              strokeWidth={active ? 2 : 1.75}
              fill={active ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span>{label}</span>
          </Link>
        );
      })}
      <style>{`
        .bottom-nav {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 120;
          display: flex;
          align-items: stretch;
          height: var(--tabbar-height);
          padding: 0 8px env(safe-area-inset-bottom, 0px);
          background: var(--bar-bg);
          border-top: 1px solid var(--border);
          -webkit-backdrop-filter: saturate(180%) blur(20px);
          backdrop-filter: saturate(180%) blur(20px);
        }

        .keyboard-open .bottom-nav {
          display: none;
        }

        @media (min-width: 768px) {
          .bottom-nav {
            display: none;
          }
        }

        .tab-item {
          flex: 1;
          min-height: 44px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          padding-top: 4px;
          text-decoration: none;
          color: var(--ink-muted);
          font: inherit;
          cursor: pointer;
        }

        .tab-item svg {
          transition: transform 150ms ease;
        }

        .tab-item:active svg {
          transform: scale(0.88);
        }

        .tab-item span {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0;
          line-height: 1.2;
          text-align: center;
        }

        .tab-item.active {
          color: var(--brand);
        }
      `}</style>
    </nav>
  );
};

export default BottomNav;
