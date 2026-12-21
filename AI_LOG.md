# AI_LOG.md

An honest summary of how AI tools were used while building **LeadFlow CRM**.

## Tools Used
- **ChatGPT:** Used at the start to break the project requirements into small, manageable feature modules (infra, auth, websites, leads, follow-ups, users, dashboard).
- **AI Coding Assistant (Antigravity):** Used step by step inside the IDE to scaffold and implement each module based on my prompts, chosen tech stack, and rules.

## My Development Workflow
For every module, I followed the same process:
1. **Context & rules first:** Shared the business requirements, tech stack (JavaScript only, no TypeScript), and commit/branching rules before writing code.
2. **One module per branch:** Built each feature separately on its own branch instead of generating the whole app at once.
3. **Guided prompts:** Specified the exact scope and technology to use (React, Vite, Tailwind, shadcn/ui, TanStack Query, Axios, Express, Prisma, JWT, bcrypt, Zod) and kept AI from adding out-of-scope features.
4. **Code review after every change:** Checked the generated code myself to catch:
   - redundant or duplicate logic,
   - hardcoded values that belonged in shared constants,
   - coding standard / structure issues, and
   - unnecessary files or overengineering.
5. **Testing & merge:** Tested the feature with AI checks and manual testing, then committed, pushed, and merged into `development`.

## Module-by-Module Log

| Branch | What was built | Key review changes I made |
| --- | --- | --- |
| `infra/project-setup` | React + Vite + Tailwind + shadcn/ui + Axios frontend; Express MVC + Prisma setup | Removed redundant `\|\|` env fallbacks; moved status codes and routes to constants; added shared `sendResponse`; switched Prisma to JS-only (`prisma-client-js` & `prisma.config.js`); fixed `primsa.js` typo; simplified `Admin` + `Staff` into a single `User` table with `Role`; reordered Prisma relations to the bottom |
| `feat/auth` | Login API, bcrypt hashing, JWT auth, RBAC middleware, login page, role-based sidebar, logout | Moved error messages into `ERROR_MESSAGES`; removed unnecessary `GET /api/auth/me`; moved JWT into an `httpOnly` cookie instead of `localStorage`; added show/hide password eye button |
| `feat/website-management` | Website CRUD APIs, Admin Websites page, dynamic `WebsiteSelect` dropdown (TanStack Query), delete guard | Verified `leadCount` calculation via Prisma `_count` and blocked deleting websites that have leads (`409`) |
| `feat/lead-management` | Lead CRUD APIs, search & filters, inline status updates, Admin-only delete, Add/Edit form | Added strict calendar-date and past-date validation for follow-up dates (allowing unchanged overdue dates on edit); extracted a reusable `useDebounce` hook |
| `feat/follow-up-management` | Lead Details page, historical notes with author & timestamp, scheduling follow-ups, Today/Overdue page, IST handling | Removed redundant `followUp.routes.js` by merging it into `lead.routes.js`; renamed confusing duplicate-looking route constants (`FOLLOW_UPS_LIST` and `UPDATE_FOLLOW_UP`) |
| `feat/user-management` | Admin-only staff account management APIs and Users page | Moved controller response messages to `SUCCESS_MESSAGES`; added Confirm Password with matching validation and eye toggle |
| `feat/dashboard` | Dashboard summary API, KPI cards, Recharts charts, CSV export with formula-injection protection | Reviewed DB-side aggregations (`Promise.all`, `count`, `groupBy`), CSV sanitization (`buildCsv` + formula prefix guard), and TanStack Query cache invalidation |

## Key Takeaways
- Keeping prompts scoped to one feature branch at a time kept changes easy to read and review.
- Reviewing AI output caught real simplifications (single `User` table, `httpOnly` cookies, removing extra route files and redundant endpoints, stricter date validation).
- All final decisions, testing, commits, and merges into `development` were done under my direction.
