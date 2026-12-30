# SchoolERP

[![CI](https://github.com/madebymarko/codepoint-school-erp/actions/workflows/ci.yml/badge.svg)](https://github.com/madebymarko/codepoint-school-erp/actions/workflows/ci.yml)

A read-only demo of a high school management system. It shows how eight departments could share one
database, and how a person's role decides what they can open.

**[Live demo](https://codepoint-school-erp.vercel.app)** · pick any role on the login page; the password is `demo1234`

> [!NOTE]
> The pages read from a real PostgreSQL database, but forms do not save changes yet. All data is generated,
> and "Greenfields High School" is invented.

![Administrator dashboard](docs/screenshots/dashboard.png)

## What it shows

| Module | Pages |
|---|---|
| Finance | Fees, suppliers and purchase orders, bank, general ledger with trial balance |
| HR | Employees, attendance, leave, payroll |
| Academics | Students, attendance, marks, report cards, timetable |
| Library | Catalogue, loans, fines |
| Inventory | Assets, movements, vehicles, consumables |
| Communications | Message form and log |
| Reports | Dashboards and standard reports |
| Administration | Users and roles, audit log, configuration |

| General ledger | Timetable |
|---|---|
| ![Chart of accounts and trial balance](docs/screenshots/ledger.png) | ![Weekly class timetable](docs/screenshots/timetable.png) |

## How it works

```mermaid
flowchart LR
  B[Browser] --> P[proxy.ts<br/>signed in?]
  P --> L[Module layout<br/>has permission?]
  L -->|yes| S[Server component] --> DB[(PostgreSQL<br/>via Prisma)]
  L -->|no| F[/forbidden]
```

Permissions are codes such as `finance.create_receipt`, grouped into twelve roles in `src/lib/rbac.ts`. The
sidebar hides modules a role cannot use, and each module checks again on the server, so typing the URL does
not get around it.

TypeScript · Next.js 16 · Prisma 7 · PostgreSQL · NextAuth v5 · Tailwind CSS · Recharts · Vitest

```
prisma/              schema for all modules, migrations, demo data
src/app/(app)/       one folder per module
src/lib/rbac.ts      roles and permissions
src/lib/session.ts   server-side permission checks
src/lib/audit.ts     hash-chained audit entry helper
tests/               permission tests
```

## Run it locally

You need Node.js 24 and an empty PostgreSQL database.

```bash
git clone https://github.com/madebymarko/codepoint-school-erp.git
cd codepoint-school-erp
npm ci
cp .env.example .env       # set DATABASE_URL and AUTH_SECRET
npx prisma migrate deploy
npm run db:seed            # deletes existing data, then creates the demo school
npm run dev                # http://localhost:3000
```

Useful accounts to compare: `admin@school.demo`, `bursar@school.demo`, `cashier@school.demo`,
`teacher.class@school.demo` and `auditor@school.demo`.

On Vercel, `vercel-build` applies migrations and builds. It does not seed, so run the seed once yourself.

## Tests

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Tests check the role rules, for example that a cashier cannot approve payments and an auditor cannot change anything.

## Limits

- **Read-only.** Saving from forms is the main missing piece.
- **The audit log shows generated entries.** The helper that writes hash-chained entries exists but no page calls
  it yet, and nothing verifies the chain.
- Admissions, transport, hostel, health and parent portals are outside this demo.

## Contributing and licence

Please open an issue and wait for a reply before starting work: see [CONTRIBUTING.md](CONTRIBUTING.md).
The code is source-available under [PolyForm Noncommercial 1.0.0](LICENSE.md). Commercial use needs my
written agreement.
