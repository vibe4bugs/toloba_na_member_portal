import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Bell, ClipboardList, Heart, LayoutGrid, MapPin, Shield, User, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { inParticipate, inToloba } from "./sections";

type Item = {
  to: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
};

const SideNav: React.FC = () => {
  const { member } = useAuth();
  const { pathname } = useLocation();

  const todo: Item[] = [
    {
      to: "/surveys",
      label: "Fill out surveys",
      icon: ClipboardList,
      active: pathname.startsWith("/surveys"),
    },
    {
      to: "/hub",
      label: "Hub & Takhmeem",
      icon: Heart,
      active: pathname === "/hub" || pathname.startsWith("/hub/"),
    },
  ];
  if (member?.is_portal_admin) {
    todo.push({
      to: "/admin",
      label: "Admin actions",
      icon: Shield,
      active:
        pathname === "/admin" ||
        pathname.startsWith("/admin/") ||
        pathname.startsWith("/hub-collections"),
    });
  }

  const toloba: Item[] = [
    {
      to: "/my-jamaat",
      label: "My Jamaat",
      icon: Users,
      active: pathname.startsWith("/my-jamaat"),
    },
    {
      to: "/jamaats",
      label: "North American Jamiat",
      icon: MapPin,
      active: pathname.startsWith("/jamaats"),
    },
  ];

  return (
    <aside className="side-nav">
      <div className="side-brand">
        <span className="brand-mark" aria-hidden="true">T</span>
        <span className="wordmark">Toloba NA</span>
      </div>

      <nav className="side-links" aria-label="Primary">
        <NavLink
          to="/announcements"
          className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
        >
          <Bell size={16} strokeWidth={1.75} />
          <span>Updates</span>
        </NavLink>

        <div className={`side-group ${inParticipate(pathname) ? "current" : ""}`}>
          <NavLink to="/participate" className={() => `side-link ${pathname === "/participate" ? "active" : ""}`}>
            <LayoutGrid size={16} strokeWidth={1.75} />
            <span>Participate</span>
          </NavLink>
          <div className="side-sub">
            {todo.map((item) => (
              <SubLink key={item.to} item={item} />
            ))}
          </div>
        </div>

        <div className={`side-group ${inToloba(pathname) ? "current" : ""}`}>
          <NavLink to="/toloba" className={() => `side-link ${pathname === "/toloba" ? "active" : ""}`}>
            <Users size={16} strokeWidth={1.75} />
            <span>Toloba NA</span>
          </NavLink>
          <div className="side-sub">
            {toloba.map((item) => (
              <SubLink key={item.to} item={item} />
            ))}
          </div>
        </div>

        <NavLink
          to="/account"
          className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
        >
          <User size={16} strokeWidth={1.75} />
          <span>Account</span>
        </NavLink>
      </nav>

      <style>{`
        .side-nav {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: var(--nav-width);
          background: var(--surface);
          border-right: 1px solid var(--border);
          z-index: 120;
          display: flex;
          flex-direction: column;
          padding: 24px 8px 16px;
          padding-top: calc(24px + env(safe-area-inset-top, 0px));
        }

        .side-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 8px 24px;
        }

        .brand-mark {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: var(--brand);
          color: white;
          display: grid;
          place-items: center;
          font-size: 13px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .wordmark {
          color: var(--ink);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.03em;
        }

        .side-links {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .side-sub {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin: 0 0 8px 20px;
        }

        .side-link {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: var(--ink-secondary);
          font-size: 14px;
          font-weight: 500;
          padding: 8px;
          border-radius: 8px;
        }

        .side-sub .side-link {
          font-size: 13px;
          padding: 6px 8px;
        }

        .side-link svg {
          flex-shrink: 0;
        }

        .side-link:hover {
          background: var(--surface-hover);
          color: var(--ink);
        }

        .side-group.current > .side-link {
          color: var(--ink);
          font-weight: 600;
        }

        .side-link.active {
          background: transparent;
          color: var(--brand);
          font-weight: 600;
        }

        .side-link.active svg {
          color: var(--brand);
        }

        @media (max-width: 767px) {
          .side-nav {
            display: none;
          }
        }
      `}</style>
    </aside>
  );
};

const SubLink: React.FC<{ item: Item }> = ({ item }) => {
  const Icon = item.icon;
  return (
    <NavLink to={item.to} className={() => `side-link ${item.active ? "active" : ""}`}>
      <Icon size={16} strokeWidth={1.75} />
      <span>{item.label}</span>
    </NavLink>
  );
};

export default SideNav;
