# Juniper Archive

Legal document archive frontend — Next.js 16 (App Router), React 19,
Tailwind CSS 4, shadcn/ui (Base UI), next-themes and Hugeicons
(`@hugeicons/react` + `@hugeicons/core-free-icons`).

Frontend only: all data comes from typed mocks behind a thin service layer,
so a real API can be plugged in later without touching components.

## Scripts

```bash
npm run dev        # start dev server
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

## Project structure

```
app/                    routes (App Router)
components/
  layout/               shared shell: navbar, footer, main layout, theme
  ui/                   shadcn primitives (add more with `npx shadcn@latest add <name>`)
  auth/                 login / password reset / 2FA
  dashboard/            executive dashboard widgets
  documents/            upload, OCR review, document viewer
  search/               search form, filters, results
  archive/              folder tree, matter file list, batch actions
  admin/                categories, users & roles, audit log
lib/
  types/                domain types (auth, document, search, archive, admin, …)
  data/                 typed mock data
  services/             mocked async services — swap bodies for real API calls
  format.ts, tree.ts    shared helpers
  utils.ts              `cn()` class helper
```

### Services

| Module    | File                    | Covers                                                    |
| --------- | ----------------------- | --------------------------------------------------------- |
| Auth      | `lib/services/auth.ts`      | login, JWT session, 2FA OTP, throttling, password reset, access levels |
| Documents | `lib/services/documents.ts` | list/detail, versions, OCR queue, batch upload + AV scan, signed URLs |
| Dashboard | `lib/services/dashboard.ts` | summary stats, ingestion activity                         |
| Search    | `lib/services/search.ts`    | fuzzy/exact full-text search, filters, facets, snippets   |
| Archive   | `lib/services/archive.ts`   | folder tree, matter files, batch actions                  |
| Admin     | `lib/services/admin.ts`     | users/roles, permission matrix, categories, audit log/CSV |

Every service function is `async` and simulates latency (`lib/services/mock.ts`).

### Demo credentials (mock)

- `admin` / `password123` → 2FA code `123456`
- `rsiregar` / `password123` → no 2FA
- Reset-password tokens: `valid-token`, `expired-token`
