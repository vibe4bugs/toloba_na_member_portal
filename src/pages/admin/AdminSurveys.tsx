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

const AdminSurveys: React.FC = () => {
  const surveys = useQuery(api.surveys.listSurveys);
  const create = useMutation(api.surveys.createSurvey);
  const setLive = useMutation(api.surveys.setSurveyLive);
  const archive = useMutation(api.surveys.archiveSurvey);
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingArchive, setPendingArchive] = useState<Id<"forms"> | null>(null);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const id = await create({ title: title.trim() });
      setTitle("");
      navigate(`/admin/surveys/${id}?tab=edit`);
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
      await archive({ formId: pendingArchive });
      setPendingArchive(null);
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  return (
    <div className="admin-page">
      <PageMasthead title="Surveys" subtitle="Build forms and read responses" />

      <div className="container">
        <ErrorText message={error} />
        <form onSubmit={(event) => void handleCreate(event)}>
          <label>
            New survey
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Weekend khidmat registration"
            />
          </label>
          <button type="submit" className="btn btn-navy" disabled={creating || !title.trim()}>
            Create survey
          </button>
        </form>

        {surveys === undefined ? (
          <ListPageSkeleton rows={3} />
        ) : surveys.length === 0 ? (
          <div className="empty-state">
            <h3>No surveys yet</h3>
            <p className="meta">Name one above to start.</p>
          </div>
        ) : (
          <div className="list-stagger list-stagger--gap-sm admin-list">
            {surveys.map((survey) => (
              <article key={survey._id} className="card admin-card">
                <div className="admin-card-top">
                  <Link to={`/admin/surveys/${survey._id}`}>{survey.title}</Link>
                  <LiveSwitch
                    isLive={survey.is_live}
                    onToggle={() => {
                      setError(null);
                      void setLive({ formId: survey._id, is_live: !survey.is_live }).catch(
                        (err: unknown) => setError(messageFrom(err)),
                      );
                    }}
                  />
                </div>
                <p className="meta">
                  {survey.responseCount} response{survey.responseCount === 1 ? "" : "s"} · Updated{" "}
                  {when(survey.updated_at)}
                </p>
                <Link
                  to={`/admin/surveys/${survey._id}?tab=responses`}
                  className="admin-text-action"
                  style={{ display: "inline-block", textDecoration: "none" }}
                >
                  Responses
                </Link>
                <button
                  type="button"
                  className="admin-text-action"
                  onClick={() => setPendingArchive(survey._id)}
                >
                  Archive
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {pendingArchive && (
        <BottomSheet labelledBy="archive-survey" onClose={() => setPendingArchive(null)}>
          {(close) => (
            <>
              <h2 id="archive-survey">Archive this survey?</h2>
              <p>Members can no longer open it. Responses are kept.</p>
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

export default AdminSurveys;
