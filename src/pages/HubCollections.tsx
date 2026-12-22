import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import type { Id } from "@tolobana/convex-backend/convex/_generated/dataModel";
import PageMasthead from "../components/Layout/PageMasthead";
import ListPageSkeleton from "../components/ListPageSkeleton";
import BottomSheet from "../components/BottomSheet";
import { messageFrom } from "../lib/messageFrom";

const HubCollections: React.FC = () => {
  const items = useQuery(api.hubCollections.listHubCollections);
  const createHub = useMutation(api.hubCollections.createHubCollection);
  const setLive = useMutation(api.hubCollections.setHubCollectionLive);
  const archive = useMutation(api.hubCollections.archiveHubCollection);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingArchive, setPendingArchive] = useState<Id<"hub_collections"> | null>(null);

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const id = await createHub({});
      navigate(`/hub-collections/${id}?tab=details`);
    } catch (err: unknown) {
      setError(messageFrom(err));
    } finally {
      setCreating(false);
    }
  }

  async function confirmArchive() {
    if (!pendingArchive) return;
    setError(null);
    try {
      await archive({ hubId: pendingArchive });
      setPendingArchive(null);
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  return (
    <div className="hub-collections-page">
      <PageMasthead
        title="Hub collections"
        subtitle="Amount, memo, and the public payment link"
      />

      <div className="container" style={{ paddingTop: 20 }}>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="btn btn-navy"
          onClick={() => void handleCreate()}
          disabled={creating}
        >
          New collection
        </button>

        {items === undefined ? (
          <ListPageSkeleton rows={3} />
        ) : items.length === 0 ? (
          <div className="empty-state">
            <h3>No collections yet</h3>
            <p className="meta">Create one to share a payment link.</p>
          </div>
        ) : (
          <div className="list-stagger list-stagger--gap-sm collection-list">
            {items.map((item) => (
              <article key={item._id} className="card collection-card">
                <div className="collection-top">
                  <Link to={`/hub-collections/${item._id}`}>{item.title}</Link>
                  <button
                    type="button"
                    className="status-switch"
                    role="switch"
                    aria-checked={item.is_live}
                    onClick={() => {
                      setError(null);
                      void setLive({ hubId: item._id, is_live: !item.is_live }).catch(
                        (err: unknown) => setError(messageFrom(err)),
                      );
                    }}
                  >
                    {item.is_live ? "Live" : "Draft"}
                  </button>
                </div>
                <p className="meta collection-updated">
                  Updated {new Date(item.updated_at).toLocaleString()}
                </p>
                <button
                  type="button"
                  className="text-action"
                  onClick={() => setPendingArchive(item._id)}
                >
                  Archive
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {pendingArchive && (
        <BottomSheet labelledBy="archive-title" onClose={() => setPendingArchive(null)}>
          {(close) => (
            <>
              <h2 id="archive-title">Archive this collection?</h2>
              <p>The public link will stop working.</p>
              <button type="button" className="btn btn-navy" onClick={() => void confirmArchive()}>
                Archive
              </button>
              <button type="button" className="btn btn-ghost" onClick={close}>
                Cancel
              </button>
            </>
          )}
        </BottomSheet>
      )}

      <style>{`
        .collection-list { margin-top: 16px; }
        .collection-card { padding: 16px; }
        .collection-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .collection-top a {
          color: var(--ink);
          font-size: 16px;
          font-weight: 600;
          letter-spacing: -0.03em;
          text-decoration: none;
        }
        .collection-updated {
          margin: 8px 0 0;
          font-variant-numeric: tabular-nums;
        }
        .status-switch {
          flex-shrink: 0;
          border: 1px solid var(--border);
          background: var(--bg);
          color: var(--ink-secondary);
          border-radius: 999px;
          padding: 4px 12px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .status-switch[aria-checked="true"] {
          color: var(--brand);
          border-color: var(--brand);
        }
        .text-action {
          margin-top: 12px;
          padding: 0;
          border: 0;
          background: none;
          color: var(--ink-muted);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default HubCollections;
