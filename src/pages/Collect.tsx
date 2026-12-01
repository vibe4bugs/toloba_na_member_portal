import React, { useState } from "react";
import { useQuery } from "convex/react";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import ListPageSkeleton from "../components/ListPageSkeleton";

const Collect: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const hub = useQuery(api.publicHubCollections.getLiveHubBySlug, slug ? { slug } : "skip");
  const [copied, setCopied] = useState<"contact" | "memo" | null>(null);

  async function copyText(kind: "contact" | "memo", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      /* The visitor can still select the text. */
    }
  }

  if (!slug) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <h1>Missing link</h1>
      </div>
    );
  }

  if (hub === undefined) return <ListPageSkeleton rows={3} tall />;

  if (hub === null) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <h1>Collection unavailable</h1>
        <p className="meta">This payment page is not active, or the link is wrong.</p>
        <Link to="/login">Sign in</Link>
      </div>
    );
  }

  const zelle = hub.zelle_contact?.trim() ?? "";
  const hasLink = Boolean(hub.payment_url && /^https?:\/\//i.test(hub.payment_url));

  return (
    <div className="collect-page">
      <div className="container" style={{ paddingTop: 32 }}>
        <h1>{hub.title}</h1>
        <p className="amount">{hub.amount_display}</p>

        {zelle && (
          <section className="card">
            <h2>Pay with Zelle</h2>
            <p className="zelle">{zelle}</p>
            <button type="button" className="btn btn-navy" onClick={() => void copyText("contact", zelle)}>
              {copied === "contact" ? "Copied" : "Copy Zelle info"}
            </button>
            <div className="qr-wrap">
              <QRCodeSVG value={zelle} size={160} level="M" title="Zelle contact" />
            </div>
            <p className="meta">Scan to copy the Zelle contact, then send from your bank app.</p>
          </section>
        )}

        {hub.desired_memo && (
          <section className="card">
            <h2>Memo, if your bank has a note field</h2>
            <p className="memo">{hub.desired_memo}</p>
            <button type="button" className="btn btn-ghost" onClick={() => void copyText("memo", hub.desired_memo)}>
              {copied === "memo" ? "Copied" : "Copy memo"}
            </button>
          </section>
        )}

        <ol>
          <li>Open your bank app.</li>
          <li>Go to Zelle.</li>
          <li>
            Send {hub.amount_display || "the amount"} to {zelle || "the Zelle contact"}
            {hub.desired_memo ? `, and include ${hub.desired_memo} if notes are available` : ""}.
          </li>
          <li>Sign in to confirm the payment so it can be checked.</li>
        </ol>

        {hasLink && (
          <a className="btn btn-ghost" href={hub.payment_url} target="_blank" rel="noopener noreferrer">
            Open payment link
          </a>
        )}
      </div>

      <style>{`
        .collect-page h1 {
          font-size: 32px;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .amount {
          font-size: 20px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          margin-bottom: 24px;
        }
        .collect-page h2 {
          font-size: 18px;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .collect-page .card { margin-bottom: 16px; }
        .zelle {
          font-size: 22px;
          font-weight: 600;
          margin-bottom: 16px;
          word-break: break-word;
        }
        .memo { margin-bottom: 16px; }
        .qr-wrap { display: flex; justify-content: center; padding: 16px 0; }
        .collect-page ol {
          margin: 0 0 16px;
          padding-left: 20px;
          color: var(--ink-secondary);
          line-height: 1.5;
        }
        .collect-page li + li { margin-top: 8px; }
      `}</style>
    </div>
  );
};

export default Collect;
