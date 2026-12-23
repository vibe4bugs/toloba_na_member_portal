import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useParams } from "react-router-dom";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import NavBar from "../../components/Layout/NavBar";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText } from "./adminUi";
import { useFlash } from "./adminHooks";
import RosterForm from "./RosterForm";
import { rosterArgs, saveRosterMember, type RosterFields } from "./rosterApi";

const AdminMemberEditor: React.FC = () => {
  const { itsNumber: itsParam } = useParams<{ itsNumber: string }>();
  const itsNumber = itsParam ? decodeURIComponent(itsParam) : "";
  const members = useQuery(api.membersAdmin.listMembers);
  const member = members?.find((m) => m.its_number === itsNumber) ?? (members ? null : undefined);

  if (member === undefined) {
    return (
      <div className="has-navbar">
        <NavBar title="Member" titleVisible={false} />
        <ListPageSkeleton rows={4} tall />
      </div>
    );
  }

  if (member === null) {
    return (
      <div className="has-navbar">
        <NavBar title="Member" />
        <div className="empty-state">
          <h3>Member not found</h3>
          <p className="meta">No one on the roster has ITS {itsNumber || "—"}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page has-navbar">
      <NavBar title={member.name} />
      <div className="container">
        {/* Keyed so live roster updates don't wipe edits in progress. */}
        <MemberForm
          key={member.its_number}
          initial={{
            its_number: member.its_number,
            name: member.name,
            email: member.email ?? "",
            designation: member.designation ?? "",
            jamaat: member.jamaat ?? "",
            coordinator: member.coordinator ?? "",
          }}
        />
      </div>
    </div>
  );
};

const MemberForm: React.FC<{ initial: RosterFields }> = ({ initial }) => {
  const save = useMutation(saveRosterMember);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, flash] = useFlash();

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await save(rosterArgs(form));
      flash("Saved.");
    } catch (err: unknown) {
      setError(messageFrom(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSave(event)}>
      <ErrorText message={error} />
      <RosterForm value={form} onChange={setForm} lockIts />
      <button type="submit" className="btn btn-navy" disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </button>
      {saved && <p className="admin-saved">{saved}</p>}
    </form>
  );
};

export default AdminMemberEditor;
