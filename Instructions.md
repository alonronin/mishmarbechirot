# Instructions — משמר בחירות (Citizen Election Guard)

מערכת ניהול משקיפים אזרחיים לבחירות — מדריך הפעלה מקיף.

## Table of Contents

1. [System Overview](#system-overview)
2. [Quick Start](#quick-start)
3. [User Roles & Seed Credentials](#user-roles--seed-credentials)
4. [Role Guides](#role-guides)
5. [Observer Flow](#observer-flow)
6. [System Entities](#system-entities)
7. [Routes Reference](#routes-reference)

---

## System Overview

**משמר בחירות** is a full-stack system for managing citizen election observers. It covers the entire lifecycle: volunteer registration, identity verification, station assignment, election-day field reporting, HQ coordination, protocol review, and telemarketing outreach.

**Stack**: Next.js 16 (App Router, RSC) + PayloadCMS (MongoDB) + shadcn/ui + Tailwind CSS

**Key Features**:

- Multi-role auth with role-based access control
- RTL Hebrew UI with i18n support (he, ar, ru, en)
- Real-time HQ war room with 3-column report board
- Regional dashboards for area-specific monitoring
- Protocol scan review with discrepancy flagging
- Telemarketing card queue with call logging and locking
- SMS integration for verification, assignment notifications, and HQ replies
- Mobile-first observer interface via personal token link (`/m/[token]`)

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Set up environment
cp .env.example .env.local
# Edit .env.local with MongoDB URI, etc.

# 3. Seed the database
pnpm tsx src/seed.ts

# 4. Start dev server
pnpm dev

# 5. Open http://localhost:3000
# Login with admin@mishmar.dev / Admin123!
```

---

## User Roles & Seed Credentials

| #   | Name        | Email                       | Password    | Role              |
| --- | ----------- | --------------------------- | ----------- | ----------------- |
| 1   | אלון כהן    | `admin@mishmar.dev`         | `Admin123!` | admin             |
| 2   | מיכל לוי    | `hq1@mishmar.dev`           | `Hq12345!`  | hq_operator       |
| 3   | דוד ישראלי  | `hq2@mishmar.dev`           | `Hq12345!`  | hq_operator       |
| 4   | שרה אברהם   | `regional1@mishmar.dev`     | `Reg12345!` | regional_observer |
| 5   | מוחמד חסן   | `regional2@mishmar.dev`     | `Reg12345!` | regional_observer |
| 6   | יעל ברון    | `reviewer1@mishmar.dev`     | `Rev12345!` | protocol_reviewer |
| 7   | נטלי פרידמן | `reviewer2@mishmar.dev`     | `Rev12345!` | protocol_reviewer |
| 8   | אור גולן    | `telemarketer1@mishmar.dev` | `Tel12345!` | telemarketer      |
| 9   | ליאת שמעון  | `telemarketer2@mishmar.dev` | `Tel12345!` | telemarketer      |

### Role Summary

| Role                | Hebrew          | Access                                  |
| ------------------- | --------------- | --------------------------------------- |
| `admin`             | מנהל מערכת      | All dashboards, management, admin panel |
| `hq_operator`       | מוקדן מטה       | HQ war room only                        |
| `regional_observer` | משקיף אזורי     | Regional dashboard only                 |
| `protocol_reviewer` | סוקר פרוטוקולים | Protocol review only                    |
| `telemarketer`      | טלמרקטר         | Telemarketing only                      |

---

## Role Guides

### Admin (`admin`)

Full system access. Key areas:

**Management Panel** (`/management`)

- **Registrants** (`/management/registrants`): View, filter, and manage volunteer registrants. Click into individual registrant details for status changes, ID verification, and notes.
- **Cities** (`/management/cities`): Configure city settings, importance levels, and blocking status.
- **Assignment Levels** (`/management/assignment-levels`): Set max observers per importance level (critical=4, high=3, medium=2, low=1).
- **Blocked Cities** (`/management/blocked-cities`): View and manage cities blocked from observer assignment.
- **Waiting List** (`/management/waiting-list`): Manage registrants pending assignment.

**Protocol Management** (`/protocols-management`)

- Assign reviewers to protocol scan tasks.
- View reviewer workload at `/protocols-management/reviewers`.

**Admin Panel** (`/admin`)

- Direct PayloadCMS admin interface for low-level data management.

Admins also have access to all other role dashboards (HQ, Regional, Protocols, Telemarketing).

---

### HQ Operator (`hq_operator`)

**HQ War Room** (`/hq`)

- 3-column board: Alerts (red/yellow urgency) | New Reports | In Progress
- Click any report card to view full details at `/hq/reports/[id]`.

**Sub-pages**:

- `/hq/reports` — All reports, sortable and filterable
- `/hq/inspections` — Inspection reports with field data
- `/hq/alerts` — High-urgency reports requiring immediate attention
- `/hq/stations` — Station status overview
- `/hq/call-log` — Communication log with observers

**Actions**:

- Handle reports by changing status (new → in_progress → handled)
- Send messages to observers (free text, yes/no questions, multiple choice)
- Messages are delivered via SMS to the observer's phone
- Reply tracking shows SMS delivery status and observer responses

---

### Regional Observer (`regional_observer`)

**Regional Dashboard** (`/regional`)

- Scoped to assigned regional committee and cities.

**Sub-pages**:

- `/regional/reports` — Reports forwarded to regional level
- `/regional/cities` — City-level overview for assigned area
- `/regional/stations` — Polling stations within assigned cities
- `/regional/observers` — Observers deployed in the region

Regional observers see only data for their assigned committee and cities (e.g., regional1 sees NORTH: Haifa, Nazareth, Acre).

---

### Protocol Reviewer (`protocol_reviewer`)

**Protocol Review** (`/protocols`)

- Queue of protocol scans to review (status: pending → in_review → reviewed/has_discrepancy).
- Click into `/protocols/[id]` for detailed review.

**Actions**:

- Claim a protocol for review
- Enter vote data from scanned protocol images
- Mark scan issues when image quality is poor
- Flag discrepancies when vote totals don't match voter counts
- Add notes for audit trail

---

### Telemarketer (`telemarketer`)

**Telemarketing** (`/telemarketing`)

- Card queue of registrants to contact.
- Cards show registrant info, call history, and status.

**Workflow**:

1. Claim a card (locks it to your user to prevent duplicate calls)
2. Call the registrant
3. Log call outcome: answered, no_answer, callback, completed, unreachable
4. Add notes and duration
5. Send SMS if needed
6. Move to next card

**Card statuses**: new → contacted → callback → completed / unreachable

---

## Observer Flow

The complete volunteer journey from registration to post-election:

### 1. Registration

- Volunteer visits `/register` and fills out the form (name, ID, phone, email, city).
- System creates a registrant record with status `pending_sms`.

### 2. SMS Verification

- System sends SMS with personal verification link.
- Volunteer clicks link → status changes to `verified`.

### 3. ID Verification

- Admin reviews registrant ID in management panel.
- Sets `idVerified: true`, status → `approved`.

### 4. Assignment

- Admin assigns approved registrant to a polling station via the assignment system.
- Registrant receives SMS with assignment details.
- Observer accesses their dashboard via personal token link: `/m/[token]`.

### 5. Assignment Confirmation (Multi-Step)

The observer confirms their assignment through a 5-step flow:

- `/m/[token]/assignment/step-1` through `step-5`
- `/m/[token]/assignment/confirmation` — Final confirmation

### 6. Election Day

Observer uses their mobile dashboard (`/m/[token]/dashboard`):

- **Report** (`/m/[token]/dashboard/report`): Submit field reports (arrival, inspection, ballot open/close, irregularities)
- **Messages** (`/m/[token]/dashboard/messages`): Receive and respond to HQ messages
- **Inspection** (`/m/[token]/dashboard/inspection`): Structured inspection checklists
- **Results** (`/m/[token]/dashboard/results`): Enter vote counting results

### 7. Post-Election

- Protocols are scanned and uploaded for review.
- Protocol reviewers verify results against observer-submitted data.
- Discrepancies are flagged for investigation.

---

## System Entities

| Collection            | Description                                                          | Seed Count |
| --------------------- | -------------------------------------------------------------------- | ---------- |
| `users`               | System operators (admin, hq, regional, reviewer, telemarketer)       | 9          |
| `regional-committees` | Geographic oversight areas (North, Center, South, Jerusalem, Sharon) | 5          |
| `cities`              | Cities with importance levels and committee assignments              | 18         |
| `polling-stations`    | Voting locations with addresses, coordinates, and committee members  | 35         |
| `parties`             | Political parties with ballot letters and cooperation status         | 8          |
| `registrants`         | Volunteer observers with verification status                         | 20         |
| `assignments`         | Observer-to-station assignments with shift info                      | 12         |
| `reports`             | Field reports from observers (arrival, inspection, results, etc.)    | 18         |
| `hq-messages`         | Bidirectional messages between HQ and observers                      | 10         |
| `protocols`           | Protocol scan review records with vote data                          | 8          |
| `telemarketing-cards` | Outreach cards with call history                                     | 8          |
| `sms-log`             | SMS delivery log (verification, assignment, HQ replies)              | 15         |

**Global**: `election-settings` — Election date, shift times, assignment levels, training videos, FAQ, social links.

---

## Routes Reference

| Route                             | Description                     | Access                          |
| --------------------------------- | ------------------------------- | ------------------------------- |
| `/`                               | System hub / homepage           | Public (shows login for guests) |
| `/login`                          | User authentication             | Public                          |
| `/register`                       | Volunteer registration          | Public                          |
| `/management`                     | Management dashboard            | admin                           |
| `/management/registrants`         | Registrant list & management    | admin                           |
| `/management/registrants/[id]`    | Individual registrant detail    | admin                           |
| `/management/cities`              | City configuration              | admin                           |
| `/management/assignment-levels`   | Observer quotas by importance   | admin                           |
| `/management/blocked-cities`      | Blocked city management         | admin                           |
| `/management/waiting-list`        | Assignment waiting list         | admin                           |
| `/hq`                             | HQ war room (3-column board)    | admin, hq_operator              |
| `/hq/reports`                     | All reports                     | admin, hq_operator              |
| `/hq/reports/[id]`                | Report detail & messaging       | admin, hq_operator              |
| `/hq/inspections`                 | Inspection reports              | admin, hq_operator              |
| `/hq/alerts`                      | High-urgency alerts             | admin, hq_operator              |
| `/hq/stations`                    | Station status overview         | admin, hq_operator              |
| `/hq/call-log`                    | Observer communication log      | admin, hq_operator              |
| `/regional`                       | Regional dashboard              | admin, regional_observer        |
| `/regional/reports`               | Regional reports                | admin, regional_observer        |
| `/regional/cities`                | Regional city view              | admin, regional_observer        |
| `/regional/stations`              | Regional station view           | admin, regional_observer        |
| `/regional/observers`             | Regional observer view          | admin, regional_observer        |
| `/protocols-management`           | Protocol assignment management  | admin                           |
| `/protocols-management/reviewers` | Reviewer workload               | admin                           |
| `/protocols`                      | Protocol review queue           | admin, protocol_reviewer        |
| `/protocols/[id]`                 | Protocol detail & review        | admin, protocol_reviewer        |
| `/telemarketing`                  | Telemarketing card queue        | admin, telemarketer             |
| `/m/[token]`                      | Observer personal portal        | Registrant (via token)          |
| `/m/[token]/dashboard`            | Observer election-day dashboard | Registrant (via token)          |
| `/m/[token]/dashboard/report`     | Submit field report             | Registrant (via token)          |
| `/m/[token]/dashboard/messages`   | HQ messages                     | Registrant (via token)          |
| `/m/[token]/dashboard/results`    | Enter vote results              | Registrant (via token)          |
| `/m/[token]/dashboard/inspection` | Inspection checklist            | Registrant (via token)          |
| `/m/[token]/assignment`           | Assignment confirmation flow    | Registrant (via token)          |
| `/admin`                          | PayloadCMS admin panel          | admin                           |
