# lvmd

LVMR Group website built with Next.js.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then choose ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more)
npm run db:local             # local Postgres, keep it running in its own terminal
npm run dev
```

The site is at http://localhost:3000 and the dashboard at http://localhost:3000/admin.

## Dashboard (`/admin`)

- **Demandes**: quote requests with their attachments, status and private notes.
- **Articles**: the blog, with drafts and preview.
- **Contenu**: contact details, legal notice, page banners, FAQs, services, testimonials, client logos, case studies.

The original texts live in `src/lib/site.ts`, `src/lib/contact.ts`, `src/lib/pageConversion.ts` and
`src/lib/site-content.ts`. The database only holds what was changed from the dashboard, and
"Revenir au contenu d'origine" deletes that change. To make something new editable, add its field to
`sectionGroups` and its original value in `src/lib/site-content.ts`, then read it with `useSiteContent()`.

## Going live

Set the variables described in `.env.example` in Vercel, then redeploy. Tables are created on first use.
Without `DATABASE_URL` the site still works: the blog is empty, quote requests are only emailed, and the
dashboard explains what is missing.

Uploaded files are stored in Postgres. Quote attachments are limited to 4 MB per request because Vercel
refuses bodies above 4.5 MB.

`package-lock.json` and `pnpm-lock.yaml` are both committed: update both when a dependency changes.
