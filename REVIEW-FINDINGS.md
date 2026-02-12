# Code Review Findings — Aggregated

## Summary by Severity

- **Critical:** 12 findings
- **High:** 25+ findings
- **Medium:** 20+ findings
- **Low:** 10+ findings

---

## 1. NEXT.JS REVIEW (next-reviewer)

### Critical

- **No `src/middleware.ts`** — Admin routes completely unprotected. Must create middleware checking `payload-token` cookie existence (not validity) per CLAUDE.md pattern.
- **`cookies()` not awaited** — Next.js 15+ requires `await cookies()`. Found in: login/actions.ts, m/[token]/actions.ts, (protected)/layout.tsx, proxy.ts, and all actions.ts using cookies.
- **`params` not awaited** — Next.js 15+ requires `const { token } = await params`. Found in all dynamic route pages: m/[token]/\*.

### High

- **No error/loading/not-found boundaries** — Missing `error.tsx`, `loading.tsx`, `not-found.tsx` in (frontend) route group and key sub-routes.
- **`src/proxy.ts` appears dead** — Not imported anywhere. Contains auth verification logic but is unreferenced.
- **Hardcoded `dir="rtl"` and `lang="he"`** in root layout — Should use i18n config, not hardcoded values.
- **Missing metadata** on most pages — Only root layout has metadata. Individual pages need titles.
- **`searchParams` not awaited** — Next.js 15+ requires `await searchParams` in page components that use it.

### Medium

- **No `<Image>` component** usage — Raw `<img>` or no images used.
- **Missing `revalidatePath`** in some server actions after mutations.
- **`my-route/route.ts`** — Appears to be a scaffold/placeholder. Should be removed or implemented.

---

## 2. PAYLOAD REVIEW (payload-reviewer)

### Critical

- **Wide-open access control** — Most collections use `() => true` for all operations or have no access control. Collections needing restriction: Registrants, Assignments, PollingStations, Inspections, WaitingList, Protocols, Messages, CallLogs, Reports.
- **No field validation** — Phone numbers, email, ID numbers (teudat zehut) have no format validation. Critical for election system data integrity.

### High

- **Missing database indexes** — No indexes on: Registrants.phone, Registrants.idNumber, Assignments.registrant, Assignments.station, WaitingList.phone, PollingStations.cityId, CallLogs.registrant.
- **No hooks for data integrity** — No beforeChange hooks for: status transitions, assignment count limits, duplicate prevention.
- **Auth collection (Users)** — Missing `tokenExpiration`, `maxLoginAttempts`, `lockUntil` config.
- **No cascading operations** — Deleting a City doesn't clean up PollingStations; deleting a Registrant doesn't clean up Assignments/WaitingList.

### Medium

- **Localization** not enabled on user-facing text fields (party names, city names, station names).
- **Plugin: payload-events** — Hardcoded cleanup interval (24h), no auth on SSE endpoint, no event filtering per user.
- **Relationships** — Some `relationTo` fields missing `hasMany` or using incorrect cardinality.

### Low

- **Inconsistent slug naming** — Mix of camelCase and kebab-case slugs.
- **payload-types.ts** may be stale — Should regenerate after collection changes.

---

## 3. UI/SHADCN REVIEW (shadcn-reviewer)

### High

- **Raw HTML elements** — Multiple files use `<button>`, `<input>`, `<select>`, `<table>` instead of shadcn Button, Input, Select, Table components. Found in: register-form.tsx, login-form.tsx, profile-form.tsx, call-form.tsx, review-form.tsx, report-form.tsx, inspection-form.tsx, results-form.tsx, assign-form.tsx, registrant-detail-form.tsx, assignment-levels-form.tsx, telemarketing-card.tsx, registrant-table.tsx, blocked-cities-list.tsx.
- **RTL directional classes** — `ml-*` should be `ms-*`, `mr-*` should be `me-*`, `pl-*` should be `ps-*`, `pr-*` should be `pe-*`, `left-*` → `start-*`, `right-*` → `end-*`. Found across most form and layout files.
- **No form validation** — Forms submit raw FormData without client-side zod validation. Should use react-hook-form + zod + shadcn Form component.

### Medium

- **No loading states** — Forms don't show loading indicators during server action execution. Need `useFormStatus` or `useTransition`.
- **No toast notifications** — No feedback after form submissions. Should use sonner/toast.
- **No Skeleton components** — Pages that load data don't show loading skeletons.
- **Missing AlertDialog** — Destructive actions (delete registrant, remove assignment) use `window.confirm` or have no confirmation.
- **No DataTable** — registrant-table.tsx uses raw HTML table instead of shadcn DataTable pattern (with sorting, filtering, pagination).

### Low

- **Hardcoded colors** — Some components use hardcoded hex/rgb instead of CSS variables.
- **Missing aria labels** — Interactive elements lack proper accessibility attributes.

---

## 4. SECURITY REVIEW (security-reviewer)

### Critical

- **No middleware.ts** — ALL routes (admin, HQ, management, regional, protocols-management) are accessible without authentication.
- **Server actions missing auth** — These actions have NO auth verification before mutations:
  - `management/registrants/actions.ts`
  - `management/blocked-cities/actions.ts`
  - `management/assignment-levels/actions.ts`
  - `hq/call-log/actions.ts`
  - `hq/reports/actions.ts`
  - `regional/reports/actions.ts`
  - `telemarketing/actions.ts`
  - `protocols-management/actions.ts`
  - `protocols/actions.ts`
- **PAYLOAD_SECRET** — Using env var `PAYLOAD_SECRET` but no validation it's set. No fallback protection.
- **Token-in-URL** — `m/[token]` exposes auth tokens in browser history, referrer headers, server logs. Tokens appear to be long-lived with no expiration.

### High

- **No rate limiting** — Login attempts, SMS sends, registration have no rate limiting. Enables brute force and SMS bombing.
- **FormData used without validation** — `formData.get('field') as string` used extensively without null/type checks. Could crash or be manipulated.
- **Cookie settings** — `payload-token` cookie may not have `httpOnly`, `secure`, `sameSite` flags set explicitly.
- **No CSRF protection** — `payload.config.ts` doesn't configure CSRF. Server actions are somewhat protected by Next.js but explicit config is better.

### Medium

- **Error messages** — Some server actions return specific error messages that could leak system info (e.g., "User not found" vs "Invalid credentials").
- **No input sanitization** — Rich text or user-provided strings not sanitized before storage.
- **SSE endpoint** (`/api/events/stream`) — No authentication check. Anyone can listen to all system events.

---

## 5. TYPESCRIPT REVIEW (typescript-reviewer)

### tsc --noEmit Results

- **74 errors** found
- Main categories:
  1. Missing `@payloadcms/richtext-lexical` import (used in payload.config.ts but not installed or types missing)
  2. `cookies()` returns Promise in Next.js 15+ — not awaited in multiple files
  3. `params` is Promise type in Next.js 15+ — not awaited
  4. Type mismatches in payload query `where` clauses
  5. Missing property types on component props

### Code-Level Issues

#### `as any` casts (8 instances)

- `src/proxy.ts:15` — `req as any`
- `src/app/(frontend)/register/actions.ts` — payload response cast
- `src/app/(frontend)/m/[token]/assignment/actions.ts` — multiple casts
- `src/plugins/payload-events/hooks.ts` — event data cast
- `src/plugins/payload-events/endpoint.ts` — request cast

#### `as string` casts (15+ instances)

- Every `actions.ts` file: `formData.get('field') as string` without null check
- Should be: `const field = formData.get('field'); if (!field || typeof field !== 'string') throw ...`

#### FormData null safety (12+ instances)

- All form-handling server actions use `formData.get()` without null guard
- Files: register/actions.ts, login/actions.ts, m/[token]/waiting/actions.ts, m/[token]/assignment/actions.ts, m/[token]/dashboard/actions.ts, hq/call-log/actions.ts, hq/reports/actions.ts, management/\*/actions.ts, telemarketing/actions.ts, protocols/actions.ts, regional/reports/actions.ts

#### Non-null assertions (5 instances)

- Protected layout: `user!.role`
- Token layout: `registrant!.id`
- Various component props

#### Missing `import type`

- Several files import types using regular `import` instead of `import type`

---

## Implementation Priority

### P0 — Must fix before any deployment

1. Create `src/middleware.ts` (auth gate for all protected routes)
2. Add auth checks to ALL server actions
3. Fix `await cookies()` / `await params` / `await searchParams` (tsc errors)
4. Add access control to ALL Payload collections
5. Fix FormData null safety in all actions

### P1 — High priority

6. Add field validation to Payload collections
7. Add database indexes
8. Add error/loading/not-found boundaries
9. Replace raw HTML with shadcn components
10. Fix RTL directional classes
11. Add rate limiting to auth endpoints
12. Fix cookie security settings
13. Add form validation with zod

### P2 — Medium priority

14. Add metadata to pages
15. Add loading states to forms
16. Add toast notifications
17. Add Skeleton components
18. Add AlertDialog for destructive actions
19. Fix localization on Payload fields
20. Fix plugin auth/filtering issues
21. Sanitize user input
22. Remove dead code (proxy.ts, my-route)

### P3 — Low priority

23. Consistent slug naming
24. Replace hardcoded colors with CSS variables
25. Add aria labels
26. Regenerate payload-types.ts
27. Fix import type usage
