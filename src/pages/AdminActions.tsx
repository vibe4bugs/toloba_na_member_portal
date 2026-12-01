import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import PageMasthead from "../components/Layout/PageMasthead";

const AdminActions: React.FC = () => {
  return (
    <div className="admin-actions-page">
      <PageMasthead title="Admin actions" />

      <div className="container" style={{ paddingTop: 20 }}>
        <Link to="/hub-collections" className="card admin-action">
          <span>
            <strong>Hub collections</strong>
            <span>Amount, memo, and the public payment link</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <style>{`
        .admin-action {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          text-decoration: none;
          color: inherit;
        }

        .admin-action > span {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .admin-action strong {
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.03em;
        }

        .admin-action strong + span {
          font-size: 13px;
          color: var(--ink-muted);
        }

        .admin-action svg {
          flex-shrink: 0;
          color: var(--ink-muted);
        }
      `}</style>
    </div>
  );
};

export default AdminActions;
