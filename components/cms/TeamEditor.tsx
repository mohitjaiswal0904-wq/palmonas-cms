"use client";

import { useMemo, useState } from "react";

import { inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import { permissionGroups, presetGrants, roleFor, type AccessMembership, type AccessRole, type AccessTeam, type AccessUser } from "@/lib/access";

type Tab = "users" | "teams" | "invites" | "roles";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function PersonPanel({
  user,
  accessRoles,
  teams,
  memberships,
  manage,
  onSave,
  onStatus,
  onOpenRole,
}: {
  user: AccessUser | null;
  accessRoles: AccessRole[];
  teams: AccessTeam[];
  memberships: AccessMembership[];
  manage: boolean;
  onSave: (userId: string, roleId: string, teamIds: string[]) => void;
  onStatus: (user: AccessUser) => void;
  onOpenRole: (roleId: string) => void;
}) {
  const [roleId, setRoleId] = useState(user?.roleId ?? "viewer");
  const [teamIds, setTeamIds] = useState<string[]>(memberships.filter((item) => item.userId === user?.id).map((item) => item.teamId));
  const userId = user?.id;
  const savedTeams = memberships.filter((item) => item.userId === userId).map((item) => item.teamId).sort().join(",");
  const [seen, setSeen] = useState(userId);
  if (userId !== seen) {
    setSeen(userId);
    setRoleId(user?.roleId ?? "viewer");
    setTeamIds(memberships.filter((item) => item.userId === userId).map((item) => item.teamId));
  }
  if (!user) return <aside className="w-full shrink-0 border-t border-line p-4 text-sm text-muted lg:w-80 lg:border-t-0 lg:border-l">Select a person to set their role and teams.</aside>;
  const role = accessRoles.find((item) => item.id === roleId);
  const duties = Object.values(role?.grants ?? {}).filter((effect) => effect === "allow").length;
  const dirty = roleId !== user.roleId || teamIds.slice().sort().join(",") !== savedTeams;
  return (
    <aside className="w-full shrink-0 overflow-auto border-t border-line p-4 lg:w-80 lg:border-t-0 lg:border-l">
      <p className="font-medium">{user.name}</p>
      <p className="mt-0.5 text-sm text-muted">{user.email}</p>
      <label className="mt-4 block text-xs text-muted">
        Role
        <select className={`${inputClass} mt-1`} disabled={!manage} value={roleId} onChange={(event) => setRoleId(event.target.value)}>
          {accessRoles.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <p className="mt-2 text-xs text-muted">{duties} responsibilities. <button type="button" className="text-brass" onClick={() => onOpenRole(roleId)}>Edit this role</button></p>
      <fieldset className="mt-4" disabled={!manage}>
        <legend className="text-xs text-muted">Teams</legend>
        <div className="mt-2 space-y-2">
          {teams.filter((item) => item.status === "active").map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={teamIds.includes(item.id)} onChange={(event) => setTeamIds((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} />
              {item.name}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="mt-4 w-full rounded-full bg-ink px-3 py-2 text-sm text-white disabled:opacity-40" disabled={!manage || !dirty} onClick={() => onSave(user.id, roleId, teamIds)}>
        Save access
      </button>
      {manage ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="rounded-full px-3 py-1.5 text-xs text-[#8f3d3d]" onClick={() => onStatus(user)}>{user.status === "active" ? `Deactivate ${user.name}` : `Reactivate ${user.name}`}</button>
        </div>
      ) : null}
    </aside>
  );
}

export function TeamEditor() {
  const cms = useCms();
  const access = cms.accessState();
  const me = access.users.find((user) => user.id === access.activeUserId) ?? access.users[0];
  const manage = Boolean(me?.isAdmin || cms.allowed("access.manage") || !access.users.some((user) => user.isAdmin && user.status === "active"));
  const [tab, setTab] = useState<Tab>("users");
  const [query, setQuery] = useState("");
  const [teamId, setTeamId] = useState<string | null>(access.teams[0]?.id ?? null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteTeam, setInviteTeam] = useState(access.teams[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(access.users[0]?.id ?? null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("viewer");
  const [newTeams, setNewTeams] = useState<string[]>([]);
  const [editingRoleId, setEditingRoleId] = useState("admin");
  const [roleEdit, setRoleEdit] = useState<AccessRole | null>(null);

  const users = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return access.users.filter((user) => {
      if (needle && !`${user.name} ${user.email}`.toLowerCase().includes(needle)) return false;
      if (roleFilter && user.roleId !== roleFilter) return false;
      if (teamFilter && !access.memberships.some((membership) => membership.userId === user.id && membership.teamId === teamFilter)) return false;
      return true;
    });
  }, [access.users, access.memberships, query, roleFilter, teamFilter]);

  const team = access.teams.find((item) => item.id === teamId) ?? null;
  function note(text: string) {
    setMessage(text);
  }

  function saveTeam(next: AccessTeam, detail: string) {
    cms.saveAccess(
      (current) => ({ ...current, teams: current.teams.map((item) => (item.id === next.id ? next : item)) }),
      { action: "Team updated", target: next.name, detail },
    );
  }

  const counts: Record<Tab, number> = {
    users: access.users.length,
    roles: access.roles.length,
    teams: access.teams.length,
    invites: access.invites.length,
  };

  return (
    <div className="h-full overflow-hidden">
      <div className="mx-auto flex h-full max-w-6xl flex-col px-8 py-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Access</p>
            <h1 className="mt-1 font-serif text-3xl">{tab === "roles" ? "Roles" : tab === "teams" ? "Teams" : tab === "invites" ? "Invitations" : "People"}</h1>
          </div>
          {tab === "users" && manage ? (
            <button type="button" className="rounded-full bg-ink px-4 py-2 text-sm text-white" onClick={() => setAdding((open) => !open)}>
              {adding ? "Close" : "Add person"}
            </button>
          ) : null}
        </div>
        <div className="mt-4 flex gap-1 border-b border-line">
          {(
            [
              ["users", "People"],
              ["roles", "Roles"],
              ["teams", "Teams"],
              ["invites", "Invitations"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${tab === id ? "border-ink text-ink" : "border-transparent text-muted"}`}
              aria-pressed={tab === id}
            >
              {label}
              <span className="ml-1.5 text-xs text-stone-400">{counts[id]}</span>
            </button>
          ))}
        </div>
        {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}

        {tab === "users" ? (
          <section className="mt-4 flex min-h-0 flex-1 flex-col">
            {adding && manage ? (
              <form
                className="mt-3 grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = newName.trim();
                  const email = newEmail.trim().toLowerCase();
                  if (!name || !email) return;
                  const id = `user-${Math.random().toString(36).slice(2, 8)}`;
                  cms.saveAccess(
                    (current) => ({
                      ...current,
                      users: [...current.users, { id, name, email, status: "active", isAdmin: newRole === "admin", roleId: newRole, password: "palmonas", lastActive: "" }],
                      memberships: [...current.memberships, ...newTeams.map((teamId) => ({ userId: id, teamId }))],
                    }),
                    { action: "Person added", target: name, detail: access.roles.find((role) => role.id === newRole)?.name ?? newRole },
                  );
                  setSelectedId(id);
                  setNewName("");
                  setNewEmail("");
                  setNewRole("viewer");
                  setNewTeams([]);
                  setAdding(false);
                  note(`${name} is in the directory as ${access.roles.find((role) => role.id === newRole)?.name ?? newRole}.`);
                }}
              >
                <label className="text-xs text-muted">Full name<input className={`${inputClass} mt-1`} required value={newName} onChange={(event) => setNewName(event.target.value)} /></label>
                <label className="text-xs text-muted">Work email<input className={`${inputClass} mt-1`} type="email" required value={newEmail} onChange={(event) => setNewEmail(event.target.value)} /></label>
                <label className="text-xs text-muted">
                  Role
                  <select className={`${inputClass} mt-1`} value={newRole} onChange={(event) => setNewRole(event.target.value)}>
                    {access.roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                </label>
                <fieldset className="text-xs text-muted">
                  <legend>Teams</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {access.teams.filter((item) => item.status === "active").map((item) => (
                      <label key={item.id} className="flex items-center gap-1.5 rounded-full border border-line px-2 py-1">
                        <input type="checkbox" checked={newTeams.includes(item.id)} onChange={(event) => setNewTeams((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} />
                        {item.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="sm:col-span-2">
                  <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm text-white">Add person</button>
                </div>
              </form>
            ) : null}
            <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-card">
              <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
                <input
                  className="h-9 min-w-48 flex-1 rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none placeholder:text-stone-400 focus:border-brass"
                  value={query}
                  placeholder="Search name or email"
                  onChange={(event) => setQuery(event.target.value)}
                />
                <label className="flex h-9 items-center gap-2 rounded-lg border border-line bg-canvas px-2 text-xs text-muted">
                  Role
                  <select className="bg-transparent text-sm text-ink outline-none" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by role">
                    <option value="">All</option>
                    {access.roles.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </label>
                <label className="flex h-9 items-center gap-2 rounded-lg border border-line bg-canvas px-2 text-xs text-muted">
                  Team
                  <select className="bg-transparent text-sm text-ink outline-none" value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)} aria-label="Filter by team">
                    <option value="">All</option>
                    {access.teams.filter((item) => item.status === "active").map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </label>
                <p className="px-1 text-xs text-muted">{users.length} of {access.users.length}</p>
              </div>
              <div className="flex min-h-0 flex-1">
              <ul className="min-h-0 flex-1 divide-y divide-line overflow-auto">
                <li className="sticky top-0 z-10 hidden grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1fr)_72px] gap-3 border-b border-line bg-card px-4 py-2 text-[11px] tracking-[0.12em] text-muted uppercase sm:grid">
                  <span>Person</span><span>Role</span><span>Teams</span><span>Status</span>
                </li>
                {users.length === 0 ? <li className="px-5 py-8 text-sm text-muted">No people match those filters.</li> : null}
                {users.map((user) => {
                  const teams = access.teams.filter((item) => access.memberships.some((membership) => membership.userId === user.id && membership.teamId === item.id));
                  const role = roleFor(access, user);
                  const selected = selectedId === user.id;
                  return (
                    <li key={user.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(user.id)}
                        className={`grid w-full gap-2 border-l-2 px-4 py-3 text-left sm:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1fr)_72px] sm:items-center sm:gap-3 ${selected ? "border-brass bg-canvas" : "border-transparent hover:bg-canvas/70"}`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone-200 text-[11px] font-medium text-ink">{initials(user.name)}</span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">{user.name}</span>
                            <span className="block truncate text-xs text-muted">{user.email}</span>
                          </span>
                        </span>
                        <span className="truncate text-sm">{role?.name ?? "No role"}</span>
                        <span className="flex min-w-0 flex-wrap gap-1">
                          {teams.length === 0 ? <span className="text-sm text-muted">—</span> : teams.slice(0, 2).map((item) => (
                            <span key={item.id} className="truncate rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">{item.name}</span>
                          ))}
                          {teams.length > 2 ? <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">+{teams.length - 2}</span> : null}
                        </span>
                        <span className={`w-fit rounded-full px-2 py-0.5 text-[11px] ${user.status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-500"}`}>{user.status === "active" ? "Active" : "Deactivated"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <PersonPanel
                user={access.users.find((user) => user.id === selectedId) ?? null}
                accessRoles={access.roles}
                teams={access.teams}
                memberships={access.memberships}
                manage={manage}
                onSave={(userId, roleId, teamIds) => {
                  const lastAdmin = access.users.filter((item) => item.roleId === "admin" && item.status === "active").length === 1 && access.users.find((item) => item.id === userId)?.roleId === "admin";
                  if (lastAdmin && roleId !== "admin") {
                    note("The last administrator keeps the CMS administrator role.");
                    return;
                  }
                  const role = access.roles.find((item) => item.id === roleId);
                  cms.saveAccess(
                    (current) => ({
                      ...current,
                      users: current.users.map((item) => (item.id === userId ? { ...item, roleId, isAdmin: roleId === "admin" } : item)),
                      memberships: [...current.memberships.filter((membership) => membership.userId !== userId), ...teamIds.map((id) => ({ userId, teamId: id }))],
                    }),
                    { action: "Person updated", target: access.users.find((item) => item.id === userId)?.name ?? "", detail: role?.name ?? roleId },
                  );
                  note(`${access.users.find((item) => item.id === userId)?.name ?? "This person"} is ${role?.name ?? roleId}.`);
                }}
                onStatus={(user) => {
                  const nextStatus = user.status === "active" ? "deactivated" : "active";
                  cms.saveAccess(
                    (current) => ({ ...current, users: current.users.map((item) => (item.id === user.id ? { ...item, status: nextStatus } : item)) }),
                    { action: nextStatus === "active" ? "User reactivated" : "User deactivated", target: user.name, detail: nextStatus },
                  );
                }}
                onOpenRole={(id) => { setEditingRoleId(id); setRoleEdit(null); setTab("roles"); }}
              />
              </div>
            </div>
          </section>
        ) : null}

        {tab === "teams" ? (
          <section className="mt-4 min-h-0 flex-1 overflow-auto grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
            <div>
              <ul className="space-y-2">
                {access.teams.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => setTeamId(item.id)} className={`w-full rounded-xl border px-3 py-3 text-left ${teamId === item.id ? "border-brass bg-card" : "border-line"}`}>
                      <span className="block text-sm font-medium">{item.name}</span>
                      <span className="mt-1 block text-xs text-muted">
                        {access.memberships.filter((membership) => membership.teamId === item.id).length} members · {item.status}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {manage ? (
                <button
                  type="button"
                  className="mt-3 text-sm text-brass"
                  onClick={() => {
                    const id = `team-${Math.random().toString(36).slice(2, 8)}`;
                    cms.saveAccess(
                      (current) => ({
                        ...current,
                        teams: [
                          ...current.teams,
                          { id, name: "New team", description: "", status: "active", grants: presetGrants("editor"), updatedAt: new Date().toISOString() },
                        ],
                      }),
                      { action: "Team created", target: "New team", detail: "" },
                    );
                    setTeamId(id);
                  }}
                >
                  Create team
                </button>
              ) : null}
            </div>
            {team ? (
              <div className="rounded-2xl border border-line bg-card p-5">
                <input className={inputClass} disabled={!manage} value={team.name} onChange={(event) => saveTeam({ ...team, name: event.target.value, updatedAt: new Date().toISOString() }, "Renamed")} />
                <textarea className={`${inputClass} mt-3 min-h-16`} disabled={!manage} value={team.description} placeholder="What this team is for" onChange={(event) => saveTeam({ ...team, description: event.target.value, updatedAt: new Date().toISOString() }, "Description")} />
                <p className="mt-4 text-[11px] tracking-[0.14em] text-muted uppercase">Members</p>
                <ul className="mt-2 space-y-2">
                  {access.users
                    .filter((user) => access.memberships.some((membership) => membership.userId === user.id && membership.teamId === team.id))
                    .map((user) => (
                      <li key={user.id} className="flex items-center justify-between text-sm">
                        <span>{user.name}</span>
                        {manage ? (
                          <button
                            type="button"
                            className="text-xs text-[#8f3d3d]"
                            onClick={() =>
                              cms.saveAccess(
                                (current) => ({ ...current, memberships: current.memberships.filter((membership) => !(membership.userId === user.id && membership.teamId === team.id)) }),
                                { action: "Member removed", target: user.name, detail: team.name },
                              )
                            }
                          >
                            Remove
                          </button>
                        ) : null}
                      </li>
                    ))}
                </ul>
                {manage ? (
                  <label className="mt-3 block text-xs text-muted">
                    Add an existing user
                    <select
                      className={`${inputClass} mt-1`}
                      value=""
                      onChange={(event) => {
                        const id = event.target.value;
                        if (!id) return;
                        cms.saveAccess(
                          (current) =>
                            current.memberships.some((membership) => membership.userId === id && membership.teamId === team.id)
                              ? current
                              : { ...current, memberships: [...current.memberships, { userId: id, teamId: team.id }] },
                          { action: "Member added", target: access.users.find((user) => user.id === id)?.name ?? id, detail: team.name },
                        );
                      }}
                    >
                      <option value="">Add a person</option>
                      {access.users
                        .filter((user) => user.status === "active" && !access.memberships.some((membership) => membership.userId === user.id && membership.teamId === team.id))
                        .map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name}
                          </option>
                        ))}
                    </select>
                  </label>
                ) : null}
                <p className="mt-5 text-xs text-muted">Access comes from each person’s role.</p>
                {manage ? (
                  <button
                    type="button"
                    className="mt-4 text-xs text-[#8f3d3d]"
                    onClick={() => {
                      if (!window.confirm(`Archive ${team.name}? People stay in the directory.`)) return;
                      saveTeam({ ...team, status: team.status === "active" ? "archived" : "active", updatedAt: new Date().toISOString() }, team.status);
                    }}
                  >
                    {team.status === "active" ? "Archive team" : "Restore team"}
                  </button>
                ) : (
                  <p className="mt-4 text-xs text-muted">You can view {team.name}. Changing it needs the CMS administrator role.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted">No teams yet.</p>
            )}
          </section>
        ) : null}

        {tab === "invites" ? (
          <section className="mt-4 min-h-0 flex-1 overflow-auto">
            {manage ? (
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const email = inviteEmail.trim().toLowerCase();
                  if (!email || !inviteTeam) return;
                  const sentAt = new Date();
                  const expires = new Date(sentAt.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
                  cms.saveAccess(
                    (current) => ({
                      ...current,
                      invites: [
                        { id: `invite-${Math.random().toString(36).slice(2, 8)}`, email, name: inviteName.trim() || email, teamId: inviteTeam, sentAt: sentAt.toISOString(), expiresAt: expires, status: "pending" },
                        ...current.invites,
                      ],
                    }),
                    { action: "User invited", target: email, detail: access.teams.find((item) => item.id === inviteTeam)?.name ?? "" },
                  );
                  setInviteEmail("");
                  setInviteName("");
                  note("Invitation saved for 7 days. No email is sent from this studio.");
                }}
              >
                <label className="text-xs text-muted">
                  Name
                  <input className={`${inputClass} mt-1`} value={inviteName} onChange={(event) => setInviteName(event.target.value)} />
                </label>
                <label className="text-xs text-muted">
                  Email
                  <input className={`${inputClass} mt-1`} type="email" required value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} />
                </label>
                <label className="text-xs text-muted">
                  Team
                  <select className={`${inputClass} mt-1`} value={inviteTeam} onChange={(event) => setInviteTeam(event.target.value)}>
                    {access.teams.filter((item) => item.status === "active").map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm text-white">Invite</button>
              </form>
            ) : null}
            <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
              {access.invites.length === 0 ? <li className="px-5 py-6 text-sm text-muted">No invitations yet. People you add on the People tab can sign in on any browser that opens this server. An invitation email uses your own mail app.</li> : null}
              {access.invites.map((invite) => {
                const expired = invite.status === "pending" && new Date(invite.expiresAt).getTime() < Date.now();
                const status = expired ? "Expired" : invite.status === "pending" ? "Pending" : invite.status === "accepted" ? "Accepted" : invite.status === "revoked" ? "Revoked" : invite.status;
                return (
                  <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                    <span>
                      <span className="block font-medium">{invite.email}</span>
                      <span className="text-xs text-muted">{access.teams.find((item) => item.id === invite.teamId)?.name ?? "Team"} · {status}{invite.status === "pending" && !expired ? ` · expires ${new Date(invite.expiresAt).toLocaleDateString()}` : ""}</span>
                    </span>
                    {manage && invite.status === "pending" && !expired ? (
                      <span className="flex gap-3 text-xs">
                        <a
                          className="text-brass"
                          href={`mailto:${invite.email}?subject=${encodeURIComponent("Palmonas studio")}&body=${encodeURIComponent(`Sign in at ${window.location.origin}/login\nEmail: ${invite.email}\nAfter an administrator accepts the invitation, the sample password is palmonas.`)}`}
                        >
                          Email invite
                        </a>
                        <button
                          type="button"
                          className="text-brass"
                          onClick={() =>
                            cms.saveAccess((current) => {
                              const userId = `user-${Math.random().toString(36).slice(2, 8)}`;
                              return {
                                ...current,
                                users: [...current.users, { id: userId, name: invite.name, email: invite.email, status: "active", isAdmin: false, roleId: "viewer", password: "palmonas", lastActive: "" }],
                                memberships: current.memberships.some((membership) => membership.userId === userId && membership.teamId === invite.teamId)
                                  ? current.memberships
                                  : [...current.memberships, { userId, teamId: invite.teamId }],
                                invites: current.invites.map((item) => (item.id === invite.id ? { ...item, status: "accepted" } : item)),
                              };
                            }, { action: "Invitation accepted", target: invite.email, detail: "" })
                          }
                        >
                          Accept here
                        </button>
                        <button type="button" className="text-[#8f3d3d]" onClick={() => cms.saveAccess((current) => ({ ...current, invites: current.invites.map((item) => (item.id === invite.id ? { ...item, status: "revoked" } : item)) }), { action: "Invitation revoked", target: invite.email, detail: "" })}>
                          Revoke
                        </button>
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {tab === "roles" ? (
          <RolesPanel
            roles={access.roles}
            users={access.users}
            manage={manage}
            selectedId={editingRoleId}
            draft={roleEdit}
            onSelect={(id) => {
              setEditingRoleId(id);
              setRoleEdit(null);
            }}
            onDraft={setRoleEdit}
            onSave={(role) => {
              cms.saveAccess(
                (current) => ({
                  ...current,
                  roles: current.roles.some((item) => item.id === role.id)
                    ? current.roles.map((item) => (item.id === role.id ? role : item))
                    : [...current.roles, role],
                }),
                { action: "Role updated", target: role.name, detail: `${Object.values(role.grants).filter((effect) => effect === "allow").length} responsibilities` },
              );
              setRoleEdit(null);
              note(`${role.name} responsibilities saved. Everyone with this role uses them now.`);
            }}
            onCreate={() => {
              const id = `role-${Math.random().toString(36).slice(2, 8)}`;
              const role: AccessRole = { id, name: "New role", summary: "", grants: presetGrants("viewer") };
              cms.saveAccess((current) => ({ ...current, roles: [...(current.roles ?? []), role] }), { action: "Role created", target: role.name, detail: "" });
              setEditingRoleId(id);
              setRoleEdit(role);
            }}
          />
        ) : null}
      </div>
    </div>
  );

}

function RolesPanel({
  roles,
  users,
  manage,
  selectedId,
  draft,
  onSelect,
  onDraft,
  onSave,
  onCreate,
}: {
  roles: AccessRole[];
  users: AccessUser[];
  manage: boolean;
  selectedId: string;
  draft: AccessRole | null;
  onSelect: (id: string) => void;
  onDraft: (role: AccessRole) => void;
  onSave: (role: AccessRole) => void;
  onCreate: () => void;
}) {
  const saved = roles.find((role) => role.id === selectedId) ?? roles[0];
  const role = draft && draft.id === saved?.id ? draft : saved;
  if (!role) return <p className="mt-6 text-sm text-muted">No roles yet.</p>;
  const people = users.filter((user) => user.roleId === role.id);
  const locked = role.id === "admin";

  return (
    <section className="mt-4 grid min-h-0 flex-1 gap-4 overflow-auto lg:grid-cols-[240px_minmax(0,1fr)]">
      <div>
        <ul className="space-y-2">
          {roles.map((item) => {
            const count = users.filter((user) => user.roleId === item.id).length;
            const allowed = Object.values(item.grants).filter((effect) => effect === "allow").length;
            return (
              <li key={item.id}>
                <button type="button" onClick={() => onSelect(item.id)} className={`w-full rounded-xl border px-3 py-3 text-left ${role.id === item.id ? "border-brass bg-card" : "border-line"}`}>
                  <span className="block text-sm font-medium">{item.name}</span>
                  <span className="mt-1 block text-xs text-muted">{count} {count === 1 ? "person" : "people"} · {allowed} responsibilities</span>
                </button>
              </li>
            );
          })}
        </ul>
        {manage ? (
          <button type="button" className="mt-3 text-sm text-brass" onClick={onCreate}>
            Create role
          </button>
        ) : null}
      </div>
      <div className="rounded-2xl border border-line bg-card p-5">
        <label className="text-xs text-muted">
          Role
          <input className={`${inputClass} mt-1`} disabled={!manage || locked} value={role.name} onChange={(event) => onDraft({ ...role, name: event.target.value })} />
        </label>
        <label className="mt-3 block text-xs text-muted">
          What this role is for
          <textarea className={`${inputClass} mt-1 min-h-16`} disabled={!manage} value={role.summary} onChange={(event) => onDraft({ ...role, summary: event.target.value })} />
        </label>
        <p className="mt-4 text-[11px] tracking-[0.14em] text-muted uppercase">Responsibilities</p>
        <div className="mt-2 space-y-4">
          {permissionGroups.map((group) => (
            <fieldset key={group.id} className="space-y-2">
              <legend className="text-sm font-medium">{group.label}</legend>
              {group.keys.map(([key, label]) => {
                const on = locked || role.grants[key] === "allow";
                return (
                  <label key={key} className="flex items-center justify-between gap-3 text-sm">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!manage || locked}
                      onChange={(event) => onDraft({ ...role, grants: { ...role.grants, [key]: event.target.checked ? "allow" : "deny" } })}
                    />
                  </label>
                );
              })}
            </fieldset>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">{people.length ? `Used by ${people.map((user) => user.name).join(", ")}.` : "No one has this role yet."}</p>
        {locked ? <p className="mt-2 text-xs text-muted">The CMS administrator role keeps every responsibility.</p> : null}
        <button
          type="button"
          className="mt-4 rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-40"
          disabled={!manage || !draft}
          onClick={() => onSave(role)}
        >
          Save role
        </button>
      </div>
    </section>
  );
}
