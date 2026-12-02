import React, { useEffect, useState } from "react";
import type { FunctionReference } from "convex/server";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import { useAuth } from "../../context/AuthContext";
import { useAdminAction } from "../../hooks/useDbQuery";

type PocSummary = {
  coordinator_name: string;
  grand_total: number;
  jamaats: {
    jamaat: string;
    member_count: number;
    contributors: number;
    total_niyyat: number;
    lines: {
      name: string;
      its_number: string;
      amount: number;
      collection_title: string;
      logged_at: number;
      payment_verified?: boolean;
    }[];
  }[];
};

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

const PocNiyyatSection: React.FC = () => {
  const { member } = useAuth();
  const loadPoc = useAdminAction(
    api.hub.pocNiyyatTotals as unknown as FunctionReference<"action">,
  );
  const [data, setData] = useState<PocSummary | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [openJamaat, setOpenJamaat] = useState<string | null>(null);

  const isPoc =
    member?.is_poc === true ||
    member?.designation?.toLowerCase() === "coordinator";

  useEffect(() => {
    if (!member?.its_number || !isPoc) {
      setData(null);
      return;
    }
    let cancelled = false;
    setData(undefined);
    setError(null);
    void (async () => {
      try {
        const result = (await loadPoc({
          its_number: member.its_number,
        })) as PocSummary | null;
        if (!cancelled) setData(result);
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setError("Could not load jamaat niyyat totals.");
          setData(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [member?.its_number, isPoc, loadPoc]);

  if (!isPoc) return null;

  return (
    <section className="poc-section">
      <h3 className="poc-title">Jamaat niyyat</h3>
      <p className="poc-lead">
        Totals of contributions logged by members under your Coordinator name.
      </p>

      {data === undefined && (
        <div className="skeleton-block poc-skeleton" role="status" aria-label="Loading totals" />
      )}
      {error && <p className="poc-error">{error}</p>}
      {data === null && !error && (
        <p className="poc-muted">No POC roster found for your ITS.</p>
      )}

      {data && (
        <>
          <div className="poc-grand">
            <span className="poc-kicker">All jamaats</span>
            <div className="poc-grand-amount">{money(data.grand_total)}</div>
          </div>

          <ul className="poc-jamaat-list">
            {data.jamaats.map((j) => {
              const open = openJamaat === j.jamaat;
              return (
                <li key={j.jamaat} className="poc-jamaat">
                  <button
                    type="button"
                    className="poc-jamaat-head"
                    onClick={() => setOpenJamaat(open ? null : j.jamaat)}
                  >
                    <span className="poc-jamaat-name">{j.jamaat}</span>
                    <span className="poc-jamaat-meta">
                      {j.contributors}/{j.member_count} logged · {money(j.total_niyyat)}
                    </span>
                  </button>
                  {open && (
                    <ul className="poc-lines">
                      {j.lines.length === 0 ? (
                        <li className="poc-muted">No niyyat logged yet.</li>
                      ) : (
                        j.lines.map((line, idx) => (
                          <li key={`${line.its_number}-${line.logged_at}-${idx}`}>
                            <strong>{line.name}</strong> — {money(line.amount)}
                            <span className="poc-muted">
                              {" "}
                              · {line.collection_title}
                              {line.payment_verified ? " · verified" : ""}
                            </span>
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <style>{`
        .poc-section {
          margin-top: 0;
        }
        .poc-title {
          font-size: 15px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .poc-kicker {
          font-size: 13px;
          color: var(--ink-muted);
        }
        .poc-lead {
          color: var(--ink-muted);
          font-size: 14px;
          margin: 0 0 16px;
        }
        .poc-skeleton {
          height: 72px;
        }
        .poc-grand {
          margin-bottom: 16px;
        }
        .poc-grand-amount {
          font-size: 28px;
          font-weight: 600;
          letter-spacing: -0.03em;
          color: var(--ink);
          margin-top: 4px;
          font-variant-numeric: tabular-nums;
        }
        .poc-jamaat-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .poc-jamaat-head {
          width: 100%;
          text-align: left;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 12px 16px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .poc-jamaat-name {
          font-weight: 600;
          color: var(--ink);
          font-size: 14px;
        }
        .poc-jamaat-meta {
          font-size: 12px;
          color: var(--ink-muted);
          font-variant-numeric: tabular-nums;
        }
        .poc-lines {
          list-style: none;
          margin: 0;
          padding: 8px 12px 4px;
          font-size: 13px;
        }
        .poc-muted { color: var(--ink-muted); font-size: 13px; }
        .poc-error { color: var(--danger); font-size: 13px; }
        .kicker {
          color: var(--ink-muted);
          font-size: 13px;
          font-weight: 500;
          display: block;
        }
      `}</style>
    </section>
  );
};

export default PocNiyyatSection;
