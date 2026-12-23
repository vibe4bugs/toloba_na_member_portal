import { makeFunctionReference } from "convex/server";

/**
 * Functions newer than the pinned @tolobana/convex-backend package, referenced
 * by name like the other recent ones (see MyJamaat.tsx). Switch to `api.*`
 * once the package pin is bumped.
 */
export type RosterFields = {
  its_number: string;
  name: string;
  email?: string;
  designation?: string;
  jamaat?: string;
  coordinator?: string;
};

export const addRosterMember = makeFunctionReference<
  "mutation",
  RosterFields,
  { its_number: string; name: string }
>("membersAdmin:addRosterMember");

export const saveRosterMember = makeFunctionReference<"mutation", RosterFields, null>(
  "membersAdmin:saveRosterMember",
);

export type PortalAdminRow = { its_number: string; name: string; email?: string };

export const listPortalAdmins = makeFunctionReference<"query", Record<string, never>, PortalAdminRow[]>(
  "portalAdmin:list",
);

export const addPortalAdmin = makeFunctionReference<"mutation", { its_number: string }, null>(
  "portalAdmin:add",
);

export const DESIGNATIONS = [
  "Member",
  "Joint Treasurer",
  "Treasurer",
  "Joint Secretary",
  "Secretary",
  "Coordinator",
  "Patron",
  "Management Member",
] as const;

export const EMPTY_ROSTER: RosterFields = {
  its_number: "",
  name: "",
  email: "",
  designation: "",
  jamaat: "",
  coordinator: "",
};

/** Empty strings become undefined so the backend clears the field. */
export function rosterArgs(form: RosterFields): RosterFields {
  const opt = (value?: string) => value?.trim() || undefined;
  return {
    its_number: form.its_number.trim(),
    name: form.name.trim(),
    email: opt(form.email),
    designation: opt(form.designation),
    jamaat: opt(form.jamaat),
    coordinator: opt(form.coordinator),
  };
}
