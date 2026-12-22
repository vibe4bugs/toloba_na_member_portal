import React from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut } from "lucide-react";
import PageMasthead from "../components/Layout/PageMasthead";
import NotificationSection from "../components/Account/NotificationSection";
import InstallApp from "../components/InstallApp";
import PocNiyyatSection from "../components/Account/PocNiyyatSection";

const Account: React.FC = () => {
  const { member, logout } = useAuth();

  const isPoc =
    member?.is_poc === true || member?.designation?.toLowerCase() === "coordinator";

  const rows = [
    { label: "Name", value: member?.name },
    { label: "ITS number", value: member?.its_number },
    member?.designation ? { label: "Designation", value: member.designation } : null,
    member?.jamaat ? { label: "Jamaat", value: member.jamaat } : null,
    member?.email ? { label: "Email", value: member.email } : null,
    member?.coordinator ? { label: "Coordinator", value: member.coordinator } : null,
  ].filter(Boolean) as { label: string; value?: string }[];

  return (
    <div className="account-page">
      <PageMasthead title="Account" />

      <div className="container account-body">
        <section className="settings-block" aria-labelledby="settings-account">
          <h2 id="settings-account" className="settings-label">
            Account information
          </h2>
          <div className="card settings-group">
            {rows.map((row) => (
              <div key={row.label} className="settings-field">
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="settings-block" aria-label="Notifications">
          <div className="card settings-group">
            <NotificationSection />
          </div>
        </section>

        {isPoc && (
          <section className="settings-block" aria-labelledby="settings-coordinator">
            <h2 id="settings-coordinator" className="settings-label">
              Coordinator
            </h2>
            <PocNiyyatSection />
          </section>
        )}

        <section className="settings-block" aria-labelledby="settings-about">
          <h2 id="settings-about" className="settings-label">
            About
          </h2>
          <div className="card settings-group settings-group--about">
            <div className="about-copy">
              <strong>Toloba NA</strong>
              <p>Announcements, surveys, and the hub for members.</p>
            </div>
            <InstallApp variant="row" />
          </div>
        </section>

        <section className="settings-block" aria-label="Sign out">
          <div className="card settings-group">
            <button type="button" className="settings-sign-out pressable" onClick={logout}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </section>
      </div>

      <style>{`
        .account-page { min-height: 100vh; }

        .account-body {
          padding-top: 16px;
        }

        .settings-block {
          margin-top: 24px;
        }

        .settings-block:first-child {
          margin-top: 0;
        }

        .settings-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--ink-muted);
          margin: 0 0 8px 16px;
          letter-spacing: 0;
          -webkit-user-select: none;
          user-select: none;
        }

        .settings-group {
          padding: 0 16px;
        }

        .settings-group--about {
          padding-bottom: 0;
        }

        .settings-field {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 48px;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }

        .settings-field:last-child {
          border-bottom: none;
        }

        .settings-field span {
          flex-shrink: 0;
          font-size: 16px;
          color: var(--ink);
        }

        .settings-field strong {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 16px;
          font-weight: 400;
          color: var(--ink-muted);
          text-align: right;
          font-variant-numeric: tabular-nums;
        }

        .about-copy {
          padding: 12px 0 14px;
        }

        .about-copy strong {
          display: block;
          font-size: 15px;
          font-weight: 600;
        }

        .about-copy p {
          margin-top: 4px;
          font-size: 14px;
          line-height: 1.45;
          color: var(--ink-secondary);
        }

        .settings-sign-out {
          width: calc(100% + 32px);
          margin: 0 -16px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: none;
          border: none;
          color: var(--danger);
          font-family: inherit;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default Account;
