import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Destination = {
  to: string;
  title: string;
  detail: string;
  icon: LucideIcon;
};

const DestinationList: React.FC<{ items: Destination[] }> = ({ items }) => {
  return (
    <div className="container destination-list">
      <div className="list-stagger">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="card destination-card list-stagger-item">
              <span className="destination-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <span className="destination-copy">
                <span className="destination-title">{item.title}</span>
                <span className="meta">{item.detail}</span>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          );
        })}
      </div>
      <style>{`
        .destination-list {
          padding-top: 16px;
        }

        .destination-list .list-stagger {
          gap: 12px;
        }

        .destination-card {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: inherit;
        }

        .destination-card:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--brand);
        }

        .destination-icon {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          color: var(--ink);
        }

        .destination-copy {
          min-width: 0;
          flex: 1;
        }

        .destination-title {
          display: block;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.03em;
        }

        .destination-card .meta {
          display: block;
          margin-top: 2px;
        }

        .destination-card svg:last-child {
          color: var(--ink-muted);
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};

export default DestinationList;
