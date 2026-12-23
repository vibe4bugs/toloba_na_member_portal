import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useParams } from "react-router-dom";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import type { Doc, Id } from "@tolobana/convex-backend/convex/_generated/dataModel";
import NavBar from "../../components/Layout/NavBar";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText, LiveSwitch, Tabs } from "./adminUi";
import { useFlash, useTab } from "./adminHooks";

const TABS = ["edit", "live"] as const;
const LABELS = { edit: "Edit", live: "Live" } as const;

const AdminAnnouncementEditor: React.FC = () => {
  const { announcementId } = useParams<{ announcementId: string }>();
  const id = announcementId as Id<"announcements"> | undefined;
  const data = useQuery(api.announcements.getAnnouncement, id ? { announcementId: id } : "skip");

  if (!id || data === null) {
    return (
      <div className="has-navbar">
        <NavBar title="Announcement" />
        <div className="empty-state">
          <h3>Announcement not found</h3>
          <p className="meta">It may have been archived.</p>
        </div>
      </div>
    );
  }

  if (data === undefined) {
    return (
      <div className="has-navbar">
        <NavBar title="Announcement" titleVisible={false} />
        <ListPageSkeleton rows={3} tall />
      </div>
    );
  }

  // Keyed so the form starts from this announcement and keeps edits across live updates.
  return <Editor key={data._id} doc={data} />;
};

const Editor: React.FC<{ doc: Doc<"announcements"> }> = ({ doc }) => {
  const [tab, setTab] = useTab(TABS, "edit");
  const update = useMutation(api.announcements.updateAnnouncement);
  const setLive = useMutation(api.announcements.setAnnouncementLive);
  const [title, setTitle] = useState(doc.title);
  const [body, setBody] = useState(doc.body);
  const [error, setError] = useState<string | null>(null);
  const [saved, flash] = useFlash();

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await update({ announcementId: doc._id, title, body });
      flash("Saved.");
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  return (
    <div className="admin-page has-navbar">
      <NavBar title={doc.title} />
      <div className="container">
        <ErrorText message={error} />
        <Tabs
          tabs={TABS}
          labels={LABELS}
          value={tab}
          onChange={(next) => {
            setError(null);
            setTab(next);
          }}
        />

        {tab === "edit" && (
          <form onSubmit={(event) => void handleSave(event)}>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label>
              Message
              <textarea
                rows={12}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="What members will read in Updates"
              />
            </label>
            <button type="submit" className="btn btn-navy">
              Save
            </button>
            {saved && <p className="admin-saved">{saved}</p>}
          </form>
        )}

        {tab === "live" && (
          <section className="card admin-card">
            <h2>Publishing</h2>
            <p className="meta">
              Live announcements show in Updates. Going live also notifies members who turned
              notifications on. Save your edits first.
            </p>
            <LiveSwitch
              large
              isLive={doc.is_live}
              onToggle={() => {
                setError(null);
                void setLive({ announcementId: doc._id, is_live: !doc.is_live }).catch((err: unknown) =>
                  setError(messageFrom(err)),
                );
              }}
            />
            <p className="meta">{doc.is_live ? "Showing in Updates." : "Draft. Only admins can see it."}</p>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminAnnouncementEditor;
