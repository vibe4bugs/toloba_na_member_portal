import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import PageMasthead from "../../components/Layout/PageMasthead";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText } from "./adminUi";
import { useFlash } from "./adminHooks";
import { addPortalAdmin, listPortalAdmins } from "./rosterApi";

const AdminPortalAdmins: React.FC = () => {
  const admins = useQuery(listPortalAdmins, {});
  const add = useMutation(addPortalAdmin);
  const [its, setIts] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, flash] = useFlash(4000);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await add({ its_number: its });
      setIts("");
      flash("Added. Admin actions now appear in their Participate tab.");
    } catch (err: unknown) {
      setError(messageFrom(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <PageMasthead title="Admins" subtitle="Who can manage the portal" />

      <div className="container">
        <form onSubmit={(event) => void handleAdd(event)}>
          <label>
            Add by ITS number
            <input
              value={its}
              onChange={(event) => setIts(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
            />
            <span className="hint">They must already be on the roster.</span>
          </label>
          <ErrorText message={error} />
          <button type="submit" className="btn btn-navy" disabled={saving || !its.trim()}>
            Make admin
          </button>
          {added && <p className="admin-saved">{added}</p>}
        </form>

        {admins === undefined ? (
          <ListPageSkeleton rows={3} />
        ) : (
          <div className="list-group admin-list">
            {admins.map((admin) => (
              <div key={admin.its_number} className="list-row">
                <span className="list-row-body">
                  <span className="list-row-title">{admin.name}</span>
                  <span className="list-row-detail">
                    {[admin.its_number, admin.email].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="meta">Removing an admin is done in the Convex dashboard for now.</p>
      </div>
    </div>
  );
};

export default AdminPortalAdmins;
