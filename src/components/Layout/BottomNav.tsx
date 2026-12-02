import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Bell, ListTodo, User, Users } from "lucide-react";
import { inParticipate, inToloba } from "./sections";

const BottomNav: React.FC = () => {
  const { pathname } = useLocation();

  const isHubDetailPage = pathname.startsWith("/hub/") && pathname !== "/hub";
  const isSurveyDetailPage = pathname.startsWith("/surveys/");
  const isCollectionEditor = pathname.startsWith("/hub-collections/");

  if (isHubDetailPage || isSurveyDetailPage || isCollectionEditor) return null;

  return (
    <nav className="bottom-nav" aria-label="Primary">
      <NavLink
        to="/announcements"
        className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
      >
        <Bell size={18} strokeWidth={1.75} />
        <span>Updates</span>
      </NavLink>
      <NavLink
        to="/participate"
        className={() => `tab-item ${inParticipate(pathname) ? "active" : ""}`}
      >
        <ListTodo size={18} strokeWidth={1.75} />
        <span>Participate</span>
      </NavLink>
      <NavLink
        to="/toloba"
        className={() => `tab-item ${inToloba(pathname) ? "active" : ""}`}
      >
        <Users size={18} strokeWidth={1.75} />
        <span>Toloba NA</span>
      </NavLink>
      <NavLink
        to="/account"
        className={({ isActive }) => `tab-item ${isActive ? "active" : ""}`}
      >
        <User size={18} strokeWidth={1.75} />
        <span>Account</span>
      </NavLink>
      <style>{`
        .bottom-nav {
          position: fixed;
          left: 16px;
          right: 16px;
          bottom: calc(8px + env(safe-area-inset-bottom, 0px));
          z-index: 120;
          display: flex;
          align-items: stretch;
          height: 56px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 24px;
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
          border-radius: 20px;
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
      `}</style>
    </nav>
  );
};

export default BottomNav;
