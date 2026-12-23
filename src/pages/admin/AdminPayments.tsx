import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import PageMasthead from "../../components/Layout/PageMasthead";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText } from "./adminUi";
import { money, when } from "./adminHooks";

type Filter = "pending_verification" | "pending_payment" | "verified" | "rejected" | "all_active" | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "pending_verification", label: "Needs checking" },
  { id: "pending_payment", label: "Awaiting donor" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
  { id: "all_active", label: "All active" },
  { id: "all", label: "All, with expired" },
];

type Row = FunctionReturnType<typeof api.zellePayments.listForReconciliation>[number];

const AdminPayments: React.FC = () => {
  const [filter, setFilter] = useState<Filter>("pending_verification");
  const rows = useQuery(api.zellePayments.listForReconciliation, {
    status_filter: filter,
    include_expired: filter === "all",
  });
  const [error, setError] = useState<string | null>(null);
  const overdue = rows?.filter((r) => r.overdue).length ?? 0;

  return (
    <div className="admin-page">
      <PageMasthead title="Payments" subtitle="Match Zelle claims to bank deposits" />

      <div className="container">
        <div className="admin-chips" role="group" aria-label="Filter payments">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>

        <ErrorText message={error} />
        {overdue > 0 && filter === "pending_verification" && (
          <p className="meta" role="status">
            {overdue} claim{overdue === 1 ? " has" : "s have"} waited past{" "}
            {rows?.[0]?.verification_followup_days ?? 5} business days. Oldest first.
          </p>
        )}

        {rows === undefined ? (
          <ListPageSkeleton rows={3} tall />
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <h3>Nothing here</h3>
            <p className="meta">No payments match this filter.</p>
          </div>
        ) : (
          <div className="list-stagger list-stagger--gap-sm">
            {rows.map((row) => (
              <PaymentCard key={row._id} row={row} onError={setError} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const PaymentCard: React.FC<{ row: Row; onError: (message: string | null) => void }> = ({ row, onError }) => {
  const markVerified = useMutation(api.zellePayments.markVerified);
  const markRejected = useMutation(api.zellePayments.markRejected);
  const updateAmount = useMutation(api.zellePayments.updateAmountExpected);
  const updateNotes = useMutation(api.zellePayments.updateStaffNotes);
  const addConfirmation = useMutation(api.zellePayments.addConfirmationLine);
  const setForwarded = useMutation(api.hub.setContributionReceiptForwarded);

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState(String(row.amount));
  const [notes, setNotes] = useState(row.staff_notes ?? "");
  const [extra, setExtra] = useState({ number: "", amount: "" });

  const currency = row.currency ?? "USD";
  const isChapter = !!row.breakdown?.length;
  const pending = row.status === "pending_verification";
  const reconcilable = pending || row.status === "pending_payment";

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(true);
    onError(null);
    try {
      await fn();
    } catch (err: unknown) {
      onError(`${label}: ${messageFrom(err)}`);
    } finally {
      setBusy(false);
    }
  }

  function emailPayer() {
    const to = row.member_email?.trim();
    if (!to) {
      onError("This payer has no email on the roster. Send the receipt another way.");
      return;
    }
    const total = money(row.amount, currency);
    const subject = encodeURIComponent(`Receipt — ${row.collection_title} — ${total}`);
    const body = encodeURIComponent(
      [
        `Salaam ${row.member_name},`,
        "",
        `We verified your contribution of ${total} toward ${row.collection_title}.`,
        row.reference_code ? `Reference: ${row.reference_code}` : null,
        "",
        "Shukran,",
        "Toloba NA",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    );
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  }

  return (
    <article className="card admin-card">
      <div className="admin-card-top">
        <span className="admin-card-title">{money(row.amount, currency)}</span>
        <span className={`admin-pill${row.overdue ? " admin-pill--warn" : ""}`}>
          {row.overdue ? "Overdue" : row.status.replace(/_/g, " ")}
        </span>
      </div>
      <p className="meta">
        {isChapter ? "Chapter" : "Personal"} · {row.member_name} · ITS {row.member_its}
        {row.member_jamaat ? ` · ${row.member_jamaat}` : ""}
      </p>
      <dl className="admin-dl">
        <dt>Collection</dt>
        <dd>{row.collection_title}</dd>
        <dt>Reference</dt>
        <dd>{row.reference_code ?? "—"}</dd>
        <dt>Confirmation</dt>
        <dd>
          {row.confirmation_number ?? "Not sent yet"}
          {row.confirmation_screenshot_url && (
            <>
              {" · "}
              <a href={row.confirmation_screenshot_url} target="_blank" rel="noopener noreferrer">
                Screenshot
              </a>
            </>
          )}
          {row.duplicate_confirmation_flag ? " · Used on another payment" : ""}
        </dd>
        <dt>Waiting</dt>
        <dd>
          {row.business_days_pending} business day{row.business_days_pending === 1 ? "" : "s"} since{" "}
          {when(row.donor_claimed_sent_at ?? row.logged_at)}
        </dd>
        {row.rejection_reason && (
          <>
            <dt>Rejected</dt>
            <dd>{row.rejection_reason}</dd>
          </>
        )}
        {row.receipt_forwarded_at && (
          <>
            <dt>Receipt</dt>
            <dd>Sent {when(row.receipt_forwarded_at)}</dd>
          </>
        )}
      </dl>

      {pending && (
        <div style={{ marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-navy"
            disabled={busy}
            onClick={() => void run("Verify", () => markVerified({ contributionId: row._id }))}
          >
            Mark verified
          </button>
          <label>
            Reason, shown to the donor
            <textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy || !reason.trim()}
            onClick={() =>
              void run("Reject", () => markRejected({ contributionId: row._id, rejection_reason: reason }))
            }
          >
            Mark rejected
          </button>
        </div>
      )}

      {row.status === "verified" && (
        <div className="admin-row-actions" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-ghost" onClick={emailPayer}>
            Email receipt
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={() =>
              void run("Receipt", () =>
                setForwarded({ contributionId: row._id, forwarded: !row.receipt_forwarded_at }),
              )
            }
          >
            {row.receipt_forwarded_at ? "Not sent" : "Mark sent"}
          </button>
        </div>
      )}

      <button type="button" className="admin-text-action" onClick={() => setOpen((v) => !v)}>
        {open ? "Hide details" : isChapter ? `Reconcile · ${row.breakdown!.length} members` : "Reconcile"}
      </button>

      {open && (
        <div style={{ marginTop: 16 }}>
          {isChapter && (
            <dl className="admin-dl" style={{ marginBottom: 16 }}>
              {row.breakdown!.map((line) => (
                <React.Fragment key={line.its_number}>
                  <dt>
                    {line.name} · {line.its_number}
                  </dt>
                  <dd>{money(line.amount)}</dd>
                </React.Fragment>
              ))}
            </dl>
          )}

          {row.confirmation_lines.length > 1 && (
            <dl className="admin-dl" style={{ marginBottom: 16 }}>
              {row.confirmation_lines.map((line, i) => (
                <React.Fragment key={i}>
                  <dt>{line.confirmation_number}</dt>
                  <dd>
                    {line.amount != null ? `${money(line.amount)} · ` : ""}
                    {when(line.claimed_sent_at)}
                    {line.screenshot_url && (
                      <>
                        {" · "}
                        <a href={line.screenshot_url} target="_blank" rel="noopener noreferrer">
                          Screenshot
                        </a>
                      </>
                    )}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          )}

          <label>
            Expected amount
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <span className="hint">Change it if the donor sent a different total.</span>
          </label>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={() => {
              const n = parseFloat(amount);
              if (!Number.isFinite(n) || n <= 0) {
                onError("Enter an amount above zero.");
                return;
              }
              void run("Amount", () =>
                updateAmount({
                  contributionId: row._id,
                  amount: n,
                  staff_notes: `Amount adjusted to ${money(n)} during reconciliation.`,
                }),
              );
            }}
          >
            Save amount
          </button>

          <label>
            Staff notes, not shown to the donor
            <textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={() => void run("Notes", () => updateNotes({ contributionId: row._id, staff_notes: notes }))}
          >
            Save notes
          </button>

          {reconcilable && (
            <>
              <label>
                Another confirmation number
                <input
                  value={extra.number}
                  onChange={(event) => setExtra({ ...extra, number: event.target.value })}
                />
                <span className="hint">For a payment sent as several transfers.</span>
              </label>
              <label>
                Its amount, optional
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  value={extra.amount}
                  onChange={(event) => setExtra({ ...extra, amount: event.target.value })}
                />
              </label>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy || !extra.number.trim()}
                onClick={() => {
                  const partial = parseFloat(extra.amount);
                  void run("Confirmation", async () => {
                    await addConfirmation({
                      contributionId: row._id,
                      confirmation_number: extra.number,
                      amount: Number.isFinite(partial) && partial > 0 ? partial : undefined,
                    });
                    setExtra({ number: "", amount: "" });
                  });
                }}
              >
                Add confirmation
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
};

export default AdminPayments;
