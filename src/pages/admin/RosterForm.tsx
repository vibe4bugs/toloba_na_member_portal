import React from "react";
import { DESIGNATIONS, type RosterFields } from "./rosterApi";

/** Fields shared by Add member and Edit member. ITS is locked when editing. */
const RosterForm: React.FC<{
  value: RosterFields;
  onChange: (next: RosterFields) => void;
  lockIts?: boolean;
}> = ({ value, onChange, lockIts }) => {
  const set = (key: keyof RosterFields) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...value, [key]: event.target.value });
  const designation = value.designation ?? "";
  const custom = designation && !(DESIGNATIONS as readonly string[]).includes(designation);

  return (
    <>
      <label>
        ITS number
        <input
          value={value.its_number}
          onChange={set("its_number")}
          inputMode="numeric"
          required
          readOnly={lockIts}
          disabled={lockIts}
        />
        {lockIts && <span className="hint">An ITS number cannot be changed.</span>}
      </label>
      <label>
        Name
        <input value={value.name} onChange={set("name")} required autoComplete="off" />
      </label>
      <label>
        Email
        <input type="email" value={value.email ?? ""} onChange={set("email")} autoComplete="off" />
        <span className="hint">Sign-in codes are sent here.</span>
      </label>
      <label>
        Designation
        <select value={designation} onChange={set("designation")}>
          <option value="">None</option>
          {custom && <option value={designation}>{designation}</option>}
          {DESIGNATIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
      <label>
        Jamaat
        <input value={value.jamaat ?? ""} onChange={set("jamaat")} />
      </label>
      <label>
        Coordinator
        <input value={value.coordinator ?? ""} onChange={set("coordinator")} />
      </label>
    </>
  );
};

export default RosterForm;
