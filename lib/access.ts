import type { CmsState, StudioMember } from "@/lib/types";

export type AccessEffect = "allow" | "deny";

export interface AccessUser {
  id: string;
  name: string;
  email: string;
  status: "active" | "deactivated";
  isAdmin: boolean;
  roleId: string;
  password: string;
  lastActive: string;
}

export interface AccessRole {
  id: string;
  name: string;
  summary: string;
  grants: Record<string, AccessEffect>;
}

export interface AccessTeam {
  id: string;
  name: string;
  description: string;
  status: "active" | "archived";
  grants: Record<string, AccessEffect>;
  updatedAt: string;
}

export interface AccessMembership {
  userId: string;
  teamId: string;
}

export interface AccessInvite {
  id: string;
  email: string;
  name: string;
  teamId: string;
  sentAt: string;
  expiresAt: string;
  status: "pending" | "accepted" | "revoked" | "expired";
}

export interface AccessOverride {
  userId: string;
  key: string;
  effect: AccessEffect;
  actorName: string;
  at: string;
}

export interface AccessAudit {
  id: string;
  at: string;
  actorName: string;
  action: string;
  target: string;
  detail: string;
}

export interface AccessState {
  users: AccessUser[];
  roles: AccessRole[];
  teams: AccessTeam[];
  memberships: AccessMembership[];
  invites: AccessInvite[];
  overrides: AccessOverride[];
  audit: AccessAudit[];
  activeUserId: string;
}

export const permissionGroups: { id: string; label: string; keys: [string, string][] }[] = [
  {
    id: "pages",
    label: "Pages",
    keys: [
      ["pages.view", "View pages"],
      ["pages.create", "Create pages"],
      ["pages.edit", "Edit pages"],
      ["pages.delete", "Delete pages"],
      ["pages.preview", "Preview"],
      ["pages.tags", "Tags"],
    ],
  },
  {
    id: "publishing",
    label: "Publishing",
    keys: [
      ["publish.publish", "Publish"],
      ["publish.schedule", "Schedule"],
      ["publish.force", "Force on or off"],
      ["publish.sale", "Sale timer"],
      ["publish.fallback", "Fallback page"],
      ["publish.restore", "Restore versions"],
    ],
  },
  {
    id: "code",
    label: "Custom code",
    keys: [["code.edit", "Edit CSS"]],
  },
  {
    id: "access",
    label: "Team and users",
    keys: [["access.manage", "Manage teams and users"]],
  },
];

const allKeys = permissionGroups.flatMap((group) => group.keys.map(([key]) => key));

function grants(allowed: string[]): Record<string, AccessEffect> {
  return Object.fromEntries(allKeys.map((key) => [key, allowed.includes(key) ? "allow" : "deny"]));
}

export const rolePresets: { id: string; label: string; grants: Record<string, AccessEffect> }[] = [
  { id: "admin", label: "CMS administrator", grants: grants(allKeys) },
  {
    id: "publisher",
    label: "Publisher",
    grants: grants([
      "pages.view",
      "pages.create",
      "pages.edit",
      "pages.preview",
      "pages.tags",
      "publish.publish",
      "publish.schedule",
      "publish.force",
      "publish.sale",
      "publish.fallback",
      "publish.restore",
    ]),
  },
  {
    id: "editor",
    label: "Editor",
    grants: grants(["pages.view", "pages.create", "pages.edit", "pages.preview", "pages.tags", "publish.restore"]),
  },
  {
    id: "contributor",
    label: "Contributor",
    grants: grants(["pages.view", "pages.create", "pages.edit", "pages.preview", "pages.tags"]),
  },
  { id: "viewer", label: "Viewer", grants: grants(["pages.view", "pages.preview"]) },
];

export function presetGrants(id: string): Record<string, AccessEffect> {
  return rolePresets.find((preset) => preset.id === id)?.grants ?? rolePresets[rolePresets.length - 1].grants;
}

export function defaultRoles(): AccessRole[] {
  return rolePresets.map((preset) => ({
    id: preset.id,
    name: preset.label,
    summary:
      preset.id === "admin"
        ? "Full studio access, including people and roles."
        : preset.id === "publisher"
          ? "Edits pages and controls publishing."
          : preset.id === "editor"
            ? "Edits pages and can restore a version."
            : preset.id === "contributor"
              ? "Edits pages. Cannot publish."
              : "Can open and preview pages.",
    grants: { ...preset.grants },
  }));
}

export function roleFor(access: AccessState, user: AccessUser): AccessRole {
  return access.roles.find((role) => role.id === user.roleId) ?? access.roles.find((role) => role.id === "viewer") ?? access.roles[0];
}

export function emptyAccess(): AccessState {
  const admin: AccessUser = {
    id: "user-admin",
    name: "Studio admin",
    email: "admin@palmonas.studio",
    status: "active",
    isAdmin: true,
    roleId: "admin",
    password: "palmonas",
    lastActive: new Date().toISOString(),
  };
  const team: AccessTeam = {
    id: "team-studio",
    name: "Studio",
    description: "Full access for the people who run this CMS.",
    status: "active",
    grants: presetGrants("admin"),
    updatedAt: new Date().toISOString(),
  };
  return {
    users: [admin],
    roles: defaultRoles(),
    teams: [team],
    memberships: [{ userId: admin.id, teamId: team.id }],
    invites: [],
    overrides: [],
    audit: [],
    activeUserId: admin.id,
  };
}

export function accessFromMembers(members: StudioMember[] | undefined): AccessState {
  const base = emptyAccess();
  if (!members?.length) return base;
  const teams = new Map<string, AccessTeam>();
  const users: AccessUser[] = [];
  const memberships: AccessMembership[] = [];
  for (const member of members) {
    const teamName = member.team.trim() || "Studio";
    let team = [...teams.values()].find((item) => item.name === teamName);
    if (!team) {
      team = {
        id: `team-${teamName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name: teamName,
        description: "",
        status: "active",
        grants: presetGrants(member.role === "admin" ? "admin" : member.role === "publisher" ? "editor" : "editor"),
        updatedAt: new Date().toISOString(),
      };
      if (member.role === "publisher") {
        team.grants = { ...team.grants, "publish.publish": "allow", "publish.schedule": "allow", "publish.force": "allow", "publish.sale": "allow", "publish.fallback": "allow", "publish.restore": "allow" };
      }
      teams.set(team.id, team);
    }
    const user: AccessUser = {
      id: member.id,
      name: member.name,
      email: `${member.id.replace(/^member-/, "")}@palmonas.studio`,
      status: "active",
      isAdmin: member.role === "admin",
      roleId: member.role === "reviewer" ? "viewer" : member.role === "admin" ? "admin" : member.role,
      password: "palmonas",
      lastActive: "",
    };
    users.push(user);
    memberships.push({ userId: user.id, teamId: team.id });
  }
  return {
    ...base,
    users,
    teams: [...teams.values()],
    memberships,
    activeUserId: users[0]?.id ?? base.activeUserId,
  };
}

function seededRoleId(user: AccessUser): string {
  if (user.roleId && rolePresets.some((preset) => preset.id === user.roleId)) return user.roleId;
  if (user.isAdmin || user.id.includes("admin")) return "admin";
  if (user.id.includes("publisher")) return "publisher";
  if (user.id.includes("editor")) return "editor";
  if (user.id.includes("reviewer")) return "viewer";
  return "viewer";
}

const personalAccounts: { user: AccessUser; teams: string[] }[] = [
  { user: { id: "user-aisha", name: "Aisha Kapoor", email: "aisha.kapoor@palmonas.studio", status: "active", isAdmin: false, roleId: "publisher", password: "palmonas", lastActive: "" }, teams: ["team-content"] },
  { user: { id: "user-rohan", name: "Rohan Mehta", email: "rohan.mehta@palmonas.studio", status: "active", isAdmin: false, roleId: "editor", password: "palmonas", lastActive: "" }, teams: ["team-content"] },
  { user: { id: "user-neha", name: "Neha Iyer", email: "neha.iyer@palmonas.studio", status: "active", isAdmin: false, roleId: "contributor", password: "palmonas", lastActive: "" }, teams: ["team-design"] },
  { user: { id: "user-kabir", name: "Kabir Shah", email: "kabir.shah@palmonas.studio", status: "active", isAdmin: false, roleId: "viewer", password: "palmonas", lastActive: "" }, teams: ["team-studio"] },
  { user: { id: "user-maya", name: "Maya Fernandes", email: "maya.fernandes@palmonas.studio", status: "active", isAdmin: false, roleId: "editor", password: "palmonas", lastActive: "" }, teams: ["team-design", "team-content"] },
  { user: { id: "user-arjun", name: "Arjun Desai", email: "arjun.desai@palmonas.studio", status: "active", isAdmin: false, roleId: "publisher", password: "palmonas", lastActive: "" }, teams: ["team-merchandising"] },
  { user: { id: "user-sara", name: "Sara Qureshi", email: "sara.qureshi@palmonas.studio", status: "active", isAdmin: false, roleId: "viewer", password: "palmonas", lastActive: "" }, teams: ["team-merchandising"] },
  { user: { id: "user-dev", name: "Dev Nair", email: "dev.nair@palmonas.studio", status: "deactivated", isAdmin: false, roleId: "contributor", password: "palmonas", lastActive: "" }, teams: ["team-design"] },
];

function withPersonalAccounts(access: AccessState): AccessState {
  const extras: AccessTeam[] = [
    { id: "team-design", name: "Design", description: "Campaign and page design", status: "active", grants: presetGrants("editor"), updatedAt: "" },
    { id: "team-merchandising", name: "Merchandising", description: "Collections and product grids", status: "active", grants: presetGrants("publisher"), updatedAt: "" },
  ];
  const teams = [...access.teams];
  for (const team of extras) {
    if (!teams.some((item) => item.id === team.id)) teams.push(team);
  }
  const users = [...access.users];
  const memberships = [...access.memberships];
  for (const account of personalAccounts) {
    if (users.some((user) => user.id === account.user.id || user.email === account.user.email)) continue;
    users.push(account.user);
    for (const teamId of account.teams) {
      if (teams.some((team) => team.id === teamId)) memberships.push({ userId: account.user.id, teamId });
    }
  }
  return { ...access, users, teams, memberships };
}

export function normalizeAccess(access: AccessState): AccessState {
  const seeded = defaultRoles();
  const roles = seeded.map((role) => {
    const saved = access.roles?.find((item) => item.id === role.id);
    if (!saved) return role;
    return { ...role, name: saved.name || role.name, summary: saved.summary ?? role.summary, grants: { ...role.grants, ...saved.grants } };
  });
  for (const extra of access.roles ?? []) {
    if (!roles.some((role) => role.id === extra.id)) {
      roles.push({ ...extra, grants: { ...presetGrants("viewer"), ...extra.grants } });
    }
  }
  const withPeople = withPersonalAccounts({ ...access, roles });
  return {
    ...withPeople,
    roles,
    users: withPeople.users.map((user) => {
      const roleId = roles.some((role) => role.id === user.roleId) ? user.roleId : seededRoleId(user);
      return { ...user, roleId, isAdmin: roleId === "admin", password: user.password || "palmonas" };
    }),
  };
}

export function readAccess(state: Pick<CmsState, "access" | "members" | "activeMemberId">): AccessState {
  if (state.access && Array.isArray(state.access.users) && state.access.users.length > 0) return normalizeAccess(state.access);
  const fromMembers = accessFromMembers(state.members);
  if (state.activeMemberId && fromMembers.users.some((user) => user.id === state.activeMemberId)) {
    fromMembers.activeUserId = state.activeMemberId;
  }
  return normalizeAccess(fromMembers);
}

export function activeUser(state: Pick<CmsState, "access" | "members" | "activeMemberId">): AccessUser {
  const access = readAccess(state);
  return access.users.find((user) => user.id === access.activeUserId) ?? access.users[0];
}

export interface AccessDecision {
  allowed: boolean;
  reason: string;
}

export function decide(state: Pick<CmsState, "access" | "members" | "activeMemberId">, userId: string, key: string): AccessDecision {
  const access = readAccess(state);
  const user = access.users.find((item) => item.id === userId);
  if (!user || user.status !== "active") return { allowed: false, reason: "This account is not active." };
  const role = roleFor(access, user);
  if (role.id === "admin" || user.isAdmin) return { allowed: true, reason: `${role.name} includes every responsibility.` };
  const effect = role.grants[key] ?? "deny";
  const label = permissionGroups.flatMap((group) => group.keys).find(([id]) => id === key)?.[1] ?? key;
  return {
    allowed: effect === "allow",
    reason: effect === "allow" ? `${role.name} includes ${label}.` : `${role.name} does not include ${label}.`,
  };
}

export function can(state: Pick<CmsState, "access" | "members" | "activeMemberId">, key: string): boolean {
  const user = activeUser(state);
  return decide(state, user.id, key).allowed;
}

export function activeAdmins(access: AccessState): AccessUser[] {
  return access.users.filter((user) => (user.isAdmin || user.roleId === "admin") && user.status === "active");
}
