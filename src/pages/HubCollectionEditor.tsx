import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import type { Id } from "@tolobana/convex-backend/convex/_generated/dataModel";
import ListPageSkeleton from "../components/ListPageSkeleton";
import { messageFrom } from "../lib/messageFrom";

const TABS = ["live", "details", "share"] as const;
type Tab = (typeof TABS)[number];

function collectUrl(slug: string) {
  return `${window.location.origin}/collect/${slug}`;
}

const HubCollectionEditor: React.FC = () => {
  const { hubId: hubIdParam } = useParams<{ hubId: string }>();
  const hubId = hubIdParam as Id<"hub_collections"> | undefined;
  const [search, setSearch] = useSearchParams();
  const tabParam = search.get("tab") ?? "details";
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "details";

  const data = useQuery(api.hubCollections.getHubCollection, hubId ? { hubId } : "skip");
  const updateHub = useMutation(api.hubCollections.updateHubCollection);
  const setLive = useMutation(api.hubCollections.setHubCollectionLive);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [amountDisplay, setAmountDisplay] = useState("");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [zelleContact, setZelleContact] = useState("");
  const [desiredMemo, setDesiredMemo] = useState("");
  const [verificationSla, setVerificationSla] = useState("3");
  const [audience, setAudience] = useState<"all_members" | "leadership">("leadership");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    setTitle(data.title);
    setSlug(data.slug);
    setAmountDisplay(data.amount_display);
    setPaymentUrl(data.payment_url);
    setZelleContact(data.zelle_contact ?? "");
    setDesiredMemo(data.desired_memo);
    setVerificationSla(String(data.verification_sla_business_days ?? 3));
    setAudience(data.member_portal_audience === "all_members" ? "all_members" : "leadership");
  }, [data?._id]);

  function setTab(next: Tab) {
    const params = new URLSearchParams(search);
    params.set("tab", next);
    setSearch(params, { replace: true });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!hubId) return;
    setError(null);
    try {
      await updateHub({
        hubId,
        title,
        slug,
        amount_display: amountDisplay,
        payment_url: paymentUrl,
        zelle_contact: zelleContact,
        desired_memo: desiredMemo,
        verification_sla_business_days: Number(verificationSla) || 3,
        member_portal_audience: audience,
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setError("Could not copy.");
    }
  }

  if (!hubId) {
    return (
      <div className="container" style={{ paddingTop: 24 }}>
        <p className="meta">Missing collection.</p>
      </div>
    );
  }

  if (data === undefined) return <ListPageSkeleton rows={4} tall />;

  if (data === null) {
    return (
      <div className="container" style={{ paddingTop: 24 }}>
        <p className="meta">That collection is no longer available.</p>
        <Link to="/hub-collections">Back to collections</Link>
      </div>
    );
  }

  const url = slug ? collectUrl(slug) : "";

  return (
    <div className="collection-editor">
      <div className="container" style={{ paddingTop: 24 }}>
        <Link to="/hub-collections" className="back-link">
          Hub collections
        </Link>
        <h1>{data.title}</h1>
        {url ? (
          <p className="meta public-url">
            <a href={url}>{url}</a>
          </p>
        ) : (
          <p className="meta">Save a slug to see the public link.</p>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="editor-tabs" role="tablist">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tab === item}
              className={tab === item ? "active" : ""}
              onClick={() => {
                setError(null);
                setTab(item);
              }}
            >
              {item === "live" ? "Live" : item === "details" ? "Details" : "QR & link"}
            </button>
          ))}
        </div>

        {tab === "live" && (
          <section className="card">
            <h2>Publishing</h2>
            <p className="meta">
              Only a live collection opens on the public link. Add an amount and a Zelle contact, or a payment link, on Details before publishing.
            </p>
            <button
              type="button"
              className="status-switch"
              role="switch"
              aria-checked={data.is_live}
              onClick={() => {
                setError(null);
                void setLive({ hubId, is_live: !data.is_live }).catch((err: unknown) =>
                  setError(messageFrom(err)),
                );
              }}
            >
              {data.is_live ? "Live" : "Draft"}
            </button>
            <p className="meta">
              {data.is_live ? "The public link is active." : "Draft. The public link stays unavailable."}
            </p>
          </section>
        )}

        {tab === "details" && (
          <form onSubmit={(event) => void handleSave(event)}>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label>
              URL slug
              <input
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="spring-fundraiser"
                autoComplete="off"
                spellCheck={false}
              />
              <span className="hint">Lowercase letters, numbers, and hyphens. Used in /collect/your-slug.</span>
            </label>
            <label>
              Amount
              <input
                value={amountDisplay}
                onChange={(event) => setAmountDisplay(event.target.value)}
                placeholder="$50.00 or Suggested: $25"
              />
              <span className="hint">Shown on the public page.</span>
            </label>
            <label>
              Zelle email or phone
              <input
                value={zelleContact}
                onChange={(event) => setZelleContact(event.target.value)}
                placeholder="payments@toloba.org"
                autoComplete="off"
              />
            </label>
            <label>
              Payment link
              <input
                type="url"
                value={paymentUrl}
                onChange={(event) => setPaymentUrl(event.target.value)}
                placeholder="https://"
              />
              <span className="hint">Optional. Leave blank for Zelle only.</span>
            </label>
            <label>
              Campaign memo
              <textarea
                rows={2}
                value={desiredMemo}
                onChange={(event) => setDesiredMemo(event.target.value)}
                placeholder="FOOD-DRIVE-2026"
              />
              <span className="hint">Each payment also gets its own REF code in the member Hub.</span>
            </label>
            <label>
              Verification, business days
              <input
                type="number"
                min={1}
                max={30}
                value={verificationSla}
                onChange={(event) => setVerificationSla(event.target.value)}
              />
              <span className="hint">Shown after a donor says they sent the payment.</span>
            </label>
            <fieldset>
              <legend>Who sees this in Hub</legend>
              <div className="audience" role="radiogroup" aria-label="Who sees this in Hub">
                <button
                  type="button"
                  role="radio"
                  aria-checked={audience === "all_members"}
                  onClick={() => setAudience("all_members")}
                >
                  All members
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={audience === "leadership"}
                  onClick={() => setAudience("leadership")}
                >
                  Leadership only
                </button>
              </div>
              <span className="hint">The public link is separate from who sees it in Hub.</span>
            </fieldset>
            <button type="submit" className="btn btn-navy">
              Save
            </button>
            {saved && <p className="saved">Saved.</p>}
          </form>
        )}

        {tab === "share" && (
          <section className="card">
            <h2>QR code and link</h2>
            {copied && <p className="saved">Copied {copied}.</p>}
            <div className="qr-wrap">
              {url ? (
                <QRCodeSVG value={url} size={180} level="M" title="Collection link" />
              ) : (
                <p className="meta">Set a slug on Details to generate the code.</p>
              )}
            </div>
            <label>
              Public URL
              <input readOnly value={url || ""} />
            </label>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!url}
              onClick={() => url && void copyText("the link", url)}
            >
              Copy link
            </button>
            <label>
              Zelle contact
              <input readOnly value={zelleContact} />
            </label>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!zelleContact}
              onClick={() => zelleContact && void copyText("the Zelle contact", zelleContact)}
            >
              Copy Zelle contact
            </button>
            <label>
              Campaign memo
              <input readOnly value={desiredMemo} />
            </label>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!desiredMemo}
              onClick={() => desiredMemo && void copyText("the memo", desiredMemo)}
            >
              Copy memo
            </button>
          </section>
        )}
      </div>

      <style>{`
        .collection-editor h1 {
          font-size: 28px;
          letter-spacing: -0.03em;
          margin: 8px 0;
        }
        .back-link {
          color: var(--ink-secondary);
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
        }
        .public-url {
          word-break: break-all;
          margin-bottom: 16px;
        }
        .public-url a { color: var(--ink-secondary); }
        .editor-tabs {
          display: flex;
          gap: 16px;
          border-bottom: 1px solid var(--border);
          margin: 16px 0;
        }
        .editor-tabs button {
          border: 0;
          background: none;
          padding: 8px 0 12px;
          color: var(--ink-muted);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .editor-tabs button.active {
          color: var(--brand);
          box-shadow: inset 0 -2px 0 var(--brand);
        }
        .collection-editor h2 {
          font-size: 18px;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .collection-editor label,
        .collection-editor fieldset {
          display: block;
          margin-bottom: 16px;
        }
        .collection-editor .hint,
        .collection-editor .meta {
          display: block;
          margin-top: 8px;
          color: var(--ink-secondary);
          font-size: 13px;
          font-weight: 400;
        }
        .status-switch {
          margin-top: 16px;
          border: 1px solid var(--border);
          background: var(--bg);
          color: var(--ink-secondary);
          border-radius: 999px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .status-switch[aria-checked="true"] {
          color: var(--brand);
          border-color: var(--brand);
        }
        .audience {
          display: flex;
          gap: 4px;
          margin-top: 8px;
          padding: 4px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
        }
        .audience button {
          flex: 1;
          min-height: 40px;
          border: 1px solid transparent;
          border-radius: 4px;
          background: transparent;
          color: var(--ink-secondary);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .audience button[aria-checked="true"] {
          background: var(--bg);
          color: var(--brand);
          border-color: var(--brand);
        }
        .audience button:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--brand);
        }
        fieldset {
          border: 0;
          padding: 0;
          margin: 0 0 16px;
        }
        legend {
          font-size: 13px;
          font-weight: 600;
          color: var(--ink);
        }
        .saved {
          margin-top: 8px;
          color: var(--brand);
          font-size: 14px;
          font-weight: 600;
        }
        .qr-wrap {
          display: flex;
          justify-content: center;
          padding: 16px 0 24px;
        }
        .collection-editor .btn { margin-bottom: 16px; }
      `}</style>
    </div>
  );
};

export default HubCollectionEditor;
