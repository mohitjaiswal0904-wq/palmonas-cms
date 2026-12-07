# Palmonas studio — UX writing

These rules apply to every new screen. Copy names the object, the stage, and the next step. The same sentence is not reused just because two buttons both save something.

This studio has no store-assignment workflow. Do not import Store, Outlet, Task, or Assignment language.

## Terms

| Use | Do not use for the same thing |
|---|---|
| Page | Post, document, screen (when you mean a CMS page) |
| Section | Block, module, widget |
| Web page / App page | Site, channel (when you mean the surface) |
| Draft / Published | Saved, live, done |
| Availability | Visibility, status (when you mean schedule or force) |
| Schedule / Force on / Force off | Enable, disable, hide (as the control names) |
| Version | Revision, snapshot, history item |
| Preview | Share (the action opens a preview, it does not send a link) |
| Person | User, member, account (in the People list) |
| Role | Access level, permission set |
| Responsibility | Permission, grant (in role editing) |
| Team | Group, department |
| Invitation | Invite, request |
| Media | Asset, file (in the library) |
| Collection link | Collection (the field is a link, not a live catalog) |

Role names stay as written: CMS administrator, Publisher, Editor, Contributor, Viewer.

## Patterns

Buttons name the outcome.

- Save page details
- Save access
- Save role
- Publish page
- Mark as draft
- Open preview
- Add person

Feedback names what changed.

- “Home is now a draft.”
- “Aisha Kapoor is now Editor.”
- “Publisher responsibilities saved. Everyone with this role uses them now.”

Empty states name the missing object and the next action.

- “No pages match that search.”
- “No people match those filters.”
- “No invitations yet. Add a person from People, or record an invitation here.”

Restricted actions say who can do it and why the control is quiet.

- “Publishing needs the Publisher role. You can still edit this page.”
- “The CMS administrator role keeps every responsibility.”

Do not write “Something went wrong”, “Save”, “Submit”, “Done”, or “Invalid input” when the object is known.

## Stage rule

Before writing a heading, button, or note:

1. Name the workflow stage.
2. Name what the person is trying to finish.
3. Name their role.
4. Name the system state (draft, published, forced off, invitation pending, person deactivated).
5. Say what happens next.

Permission checks stay in code. Copy only explains the result.
