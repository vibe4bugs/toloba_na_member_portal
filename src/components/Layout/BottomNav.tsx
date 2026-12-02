import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { Bell, ClipboardList, Ellipsis, Heart, MapPin, Shield, User, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import { useAuth } from "../../context/AuthContext";
import { useAdminReadQuery } from "../../hooks/useDbQuery";

type OverflowItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
};

const BottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { member } = useAuth();
  const collections = useAdminReadQuery(
    api.hub.listLive,
    member ? { designation: member.designation } : "skip",
  );
  const showHub = (collections?.length ?? 0) > 0;
  const [moreOpen, setMoreOpen] = useState(false);

  const isHubDetailPage = pathname.startsWith("/hub/") && pathname !== "/hub";
  const isSurveyDetailPage = pathname.startsWith("/surveys/");
  const isCollectionEditor = pathname.startsWith("/hub-collections/");

  const overflow: OverflowItem[] = [
    {
      to: "/jamaats",
      label: "Map",
      icon: MapPin,
      isActive: pathname.startsWith("/jamaats"),
    },
  ];
  if (showHub) {
    overflow.push({
      to: "/hub",
      label: "Hub",
      icon: Heart,
      isActive: pathname === "/hub" || pathname.startsWith("/hub/"),
    });
  }
  if (member?.is_portal_admin) {
    overflow.push({
      to: "/admin",
      label: "Admin actions",
      icon: Shield,
      isActive: pathname === "/admin" || pathname.startsWith("/hub-collections"),
    });
  }

  const showMore = overflow.length > 1;
  const moreActive = showMore && overflow.some((item) => item.isActive);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  if (isHubDetailPage || isSurveyDetailPage || isCollectionEditor) return null;

  return (
    <>
      <nav className="bottom-nav" aria-label="Primary">
        <NavLink
          to="/announcements"
          className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
        >
          <Bell size={18} strokeWidth={1.75} />
          <span>Updates</span>
        </NavLink>
        <NavLink
          to="/surveys"
          className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
        >
          <ClipboardList size={18} strokeWidth={1.75} />
          <span>Surveys</span>
        </NavLink>
        {!showMore && (
          <NavLink
            to="/jamaats"
            className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
          >
            <MapPin size={18} strokeWidth={1.75} />
            <span>Map</span>
          </NavLink>
        )}
        <NavLink
          to="/my-jamaat"
          className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
        >
          <Users size={18} strokeWidth={1.75} />
          <span>My Jamaat</span>
        </NavLink>
        <NavLink
          to="/account"
          className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
        >
          <User size={18} strokeWidth={1.75} />
          <span>Account</span>
        </NavLink>
        {showMore && (
          <button
            type="button"
            className={`tab-item ${moreActive ? "active" : ""}`}
            aria-expanded={moreOpen}
            aria-controls="more-menu"
            onClick={() => setMoreOpen((open) => !open)}
          >
            <Ellipsis size={18} strokeWidth={1.75} />
            <span>More</span>
          </button>
        )}
      </nav>

      {showMore &&
        moreOpen &&
        createPortal(
          <div className="more-sheet" role="presentation" onClick={() => setMoreOpen(false)}>
            <div
              id="more-menu"
              className="more-panel"
              role="dialog"
              aria-label="More"
              onClick={(event) => event.stopPropagation()}
            >
              <nav className="more-links" aria-label="More">
                {overflow.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={`more-link ${item.isActive ? "active" : ""}`}
                      onClick={() => setMoreOpen(false)}
                    >
                      <Icon size={18} strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>,
          document.body,
        )}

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
          padding-bottom: env(safe-area-inset-bottom, 0px);
          background: var(--bg);
          border-top: 1px solid var(--border);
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
          text-decoration: none;
          color: var(--ink-muted);
          background: none;
          border: none;
          font: inherit;
          padding: 0;
          cursor: pointer;
        }

        .tab-item span {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: -0.01em;
          line-height: 1.1;
          text-align: center;
        }

        .tab-item.active {
          color: var(--brand);
        }

        .more-sheet {
          position: fixed;
          left: 0;
          right: 0;
          top: 0;
          bottom: var(--tabbar-height);
          z-index: 110;
          background: rgba(9, 9, 11, 0.4);
          display: flex;
          align-items: flex-end;
        }

        .more-panel {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          border-bottom: none;
          border-radius: 16px 16px 0 0;
          padding: 8px 16px;
        }

        .more-links {
          display: flex;
          flex-direction: column;
        }

        .more-link {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 48px;
          padding: 12px 0;
          text-decoration: none;
          color: var(--ink);
          font-size: 15px;
          font-weight: 500;
          border-bottom: 1px solid var(--border);
          user-select: none;
        }

        .more-link:last-child {
          border-bottom: none;
        }

        .more-link.active {
          color: var(--brand);
          font-weight: 600;
        }

        @media (min-width: 768px) {
          .more-sheet {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default BottomNav;
