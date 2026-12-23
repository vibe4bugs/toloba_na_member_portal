import React, { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import PageMasthead from "../../components/Layout/PageMasthead";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import BottomSheet from "../../components/BottomSheet";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText } from "./adminUi";
import { useFlash } from "./adminHooks";
import RosterForm from "./RosterForm";
import { EMPTY_ROSTER, addRosterMember, rosterArgs } from "./rosterApi";

/** Rendering thousands of rows at once stalls phones; search narrows the rest. */
const SHOWN = 100;

const AdminMembers: React.FC = () => {
  const members = useQuery(api.membersAdmin.listMembers);
  const addMember = useMutation(addRosterMember);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_ROSTER);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, flash] = useFlash(4000);

  const filtered = useMemo(() => {
    if (!members) return [];
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) =>
      [m.name, m.its_number, m.email, m.designation, m.jamaat, m.coordinator]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [members, search]);

  async function handleAdd(event: React.FormEvent, close: () => void) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const row = await addMember(rosterArgs(form));
      setForm(EMPTY_ROSTER);
      close();
      flash(`Added ${row.name}.`);
    } catch (err: unknown) {
      setError(messageFrom(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <PageMasthead
        title="Members"
        subtitle={members ? `${members.length} on the roster` : "The sign-in roster"}
      />

      <div className="container">
        {added && <p className="admin-saved">{added}</p>}
        <label>
          Search
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, ITS, jamaat…"
            autoComplete="off"
          />
        </label>
        <button
          type="button"
          className="btn btn-navy"
          onClick={() => {
            setError(null);
            setAdding(true);
          }}
        >
          Add member
        </button>

        {members === undefined ? (
          <ListPageSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h3>{members.length === 0 ? "No members yet" : "No matches"}</h3>
            <p className="meta">
              {members.length === 0 ? "Add the first member above." : "Try a name, ITS number, or jamaat."}
            </p>
          </div>
        ) : (
          <>
            <div className="list-group admin-list">
              {filtered.slice(0, SHOWN).map((m) => (
                <Link
                  key={m.its_number}
                  to={`/admin/members/${encodeURIComponent(m.its_number)}`}
                  className="list-row pressable"
                >
                  <span className="list-row-body">
                    <span className="list-row-title">{m.name}</span>
                    <span className="list-row-detail">
                      {[m.its_number, m.designation, m.jamaat].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <ChevronRight className="list-row-chevron" size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
            {filtered.length > SHOWN && (
              <p className="meta">
                Showing {SHOWN} of {filtered.length}. Search to find someone else.
              </p>
            )}
          </>
        )}
      </div>

      {adding && (
        <BottomSheet labelledBy="add-member" onClose={() => setAdding(false)}>
          {(close) => (
            <form className="admin-page" onSubmit={(event) => void handleAdd(event, close)}>
              <h2 id="add-member">Add member</h2>
              <ErrorText message={error} />
              <RosterForm value={form} onChange={setForm} />
              <button type="submit" className="btn btn-navy" disabled={saving}>
                {saving ? "Adding…" : "Add member"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={close}>
                Cancel
              </button>
            </form>
          )}
        </BottomSheet>
      )}
    </div>
  );
};

export default AdminMembers;
