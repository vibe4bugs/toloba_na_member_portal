import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import type { Id } from "@tolobana/convex-backend/convex/_generated/dataModel";
import PageMasthead from "../../components/Layout/PageMasthead";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import BottomSheet from "../../components/BottomSheet";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText, LiveSwitch } from "./adminUi";
import { when } from "./adminHooks";

const AdminAnnouncements: React.FC = () => {
  const items = useQuery(api.announcements.listAnnouncements);
  const create = useMutation(api.announcements.createAnnouncement);
  const setLive = useMutation(api.announcements.setAnnouncementLive);
  const archive = useMutation(api.announcements.archiveAnnouncement);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingArchive, setPendingArchive] = useState<Id<"announcements"> | null>(null);

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const id = await create({});
      navigate(`/admin/announcements/${id}?tab=edit`);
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
      await archive({ announcementId: pendingArchive });
      setPendingArchive(null);
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  return (
    <div className="admin-page">
      <PageMasthead title="Announcements" subtitle="Members see live ones in Updates" />

      <div className="container">
        <ErrorText message={error} />
        <button
          type="button"
          className="btn btn-navy"
          onClick={() => void handleCreate()}
          disabled={creating}
        >
          New announcement
        </button>

        {items === undefined ? (
          <ListPageSkeleton rows={3} />
        ) : items.length === 0 ? (
          <div className="empty-state">
            <h3>No announcements yet</h3>
            <p className="meta">Create one, then switch it to Live.</p>
          </div>
        ) : (
          <div className="list-stagger list-stagger--gap-sm admin-list">
            {items.map((item) => (
              <article key={item._id} className="card admin-card">
                <div className="admin-card-top">
                  <Link to={`/admin/announcements/${item._id}`}>{item.title}</Link>
                  <LiveSwitch
                    isLive={item.is_live}
                    onToggle={() => {
                      setError(null);
                      void setLive({ announcementId: item._id, is_live: !item.is_live }).catch(
                        (err: unknown) => setError(messageFrom(err)),
                      );
                    }}
                  />
                </div>
                <p className="meta">Updated {when(item.updated_at)}</p>
                <button
                  type="button"
                  className="admin-text-action"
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
        <BottomSheet labelledBy="archive-announcement" onClose={() => setPendingArchive(null)}>
          {(close) => (
            <>
              <h2 id="archive-announcement">Archive this announcement?</h2>
              <p>It disappears from Updates for everyone.</p>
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
    </div>
  );
};

export default AdminAnnouncements;
