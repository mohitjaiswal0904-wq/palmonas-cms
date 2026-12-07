# Palmonas CMS

A local studio for Palmonas website and app pages. Sign-in, pages, the header, the footer, media, people, and roles are stored in this browser (`localStorage`, key `palmonas-cms-ui-v1`) and copied to this machine at `/api/studio`.

Sign-in checks that saved record. It is not a separate account server. **Publish page** and **Publish header** record a version in that same record. They do not update the live Palmonas shop.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

## Run it

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000/login](http://localhost:3000/login). `/` redirects there.

```bash
pnpm lint
pnpm build
```

## Where things live

- `app/login` — sign-in
- `app/admin` — studio screens
- `components/cms` — editor, preview, media, header, footer, and people
- `lib/store.tsx` — load and save
- `lib/access.ts` — people, roles, and teams
- `lib/session.ts` — who is signed in, in this browser
- `lib/types.ts` — page and section shapes
- `lib/seed.ts` — starting content, used when this browser has no save yet

Saved work is kept. The seed only fills pieces that are missing.

Product rows in the preview are sample jewellery plus the catalogue saved in this studio. They are not a live collection.
