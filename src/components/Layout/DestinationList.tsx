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
      <div className="list-group">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="list-row pressable">
              <span className="list-row-icon" aria-hidden="true">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <span className="list-row-body">
                <span className="list-row-title">{item.title}</span>
                <span className="list-row-detail">{item.detail}</span>
              </span>
              <ChevronRight className="list-row-chevron" size={18} aria-hidden="true" />
            </Link>
          );
        })}
      </div>
      <style>{`
        .destination-list {
          padding-top: 16px;
        }
      `}</style>
    </div>
  );
};

export default DestinationList;
