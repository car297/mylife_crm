# MyLife — Personal Dashboard & CRM

A self-hosted, offline-first personal app for managing your relationships, habits, and life — built with Next.js and SQLite. No cloud required, no AI dependencies, no subscriptions.

---

## Vision

MyLife is a modular personal OS. It starts as a CRM to manage the people in your life, and grows over time into a full life dashboard — tracking habits, mood, goals, and eventually your reading life. Everything lives locally, runs fast, and stays private.

---

## Modules

### ✅ Phase 1 — Personal CRM
The foundation. Manage your contacts and never let an important relationship go cold.

### 🔜 Phase 2 — Life Dashboard
Layer in daily habit tracking, mood logging, and goal progress on top of the CRM.

### 📚 Phase 3 — Reading Tracker
Log books, track reading progress, write notes and ratings, visualize your reading over time.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | SQLite via `better-sqlite3` |
| Data access | Next.js API routes |
| Package manager | npm |

---

## Phase 1: CRM — Feature Spec

### Contacts
- Add, edit, and delete contacts
- Fields: name, email, phone, company, relationship type, tags, follow-up date
- Relationship types: `friend`, `work`, `family`, `other`
- Search and filter by name, company, or relationship type

### Notes
- Each contact has a running, timestamped notes log
- Append-only — notes are never edited, only added
- Useful for logging conversations, updates, context

### Follow-up Reminders
- Set a follow-up date on any contact
- Contacts list highlights overdue (🔴), due soon (🟡), and clear (🟢) contacts
- Future: dashboard widget showing who to reach out to this week

---

## Data Model

### `contacts`
```
id              INTEGER PRIMARY KEY
name            TEXT NOT NULL
email           TEXT
phone           TEXT
company         TEXT
relationship    TEXT  (friend | work | family | other)
tags            TEXT  (comma-separated)
follow_up_date  TEXT  (ISO date)
created_at      TEXT
updated_at      TEXT
```

### `notes`
```
id          INTEGER PRIMARY KEY
contact_id  INTEGER (FK → contacts.id)
content     TEXT NOT NULL
created_at  TEXT
```

---

## API Routes

| Method | Route | Description |
|---|---|---|
| GET | `/api/contacts` | List all contacts |
| POST | `/api/contacts` | Create a contact |
| GET | `/api/contacts/[id]` | Get a single contact |
| PUT | `/api/contacts/[id]` | Update a contact |
| DELETE | `/api/contacts/[id]` | Delete a contact |
| GET | `/api/contacts/[id]/notes` | Get notes for a contact |
| POST | `/api/contacts/[id]/notes` | Add a note to a contact |

---

## Project Structure

```
mylife/
├── app/
│   ├── layout.tsx          # Root layout with sidebar nav
│   ├── page.tsx            # Home / redirect
│   └── crm/
│       ├── page.tsx        # Contacts list
│       └── [id]/
│           └── page.tsx    # Contact detail
├── components/
│   ├── Sidebar.tsx
│   ├── ContactCard.tsx
│   ├── NotesList.tsx
│   └── FollowUpBadge.tsx
├── lib/
│   ├── db.ts               # SQLite connection + schema init
│   └── types.ts            # Shared TypeScript types
├── scripts/
│   └── seed.ts             # Sample data for dev
├── .gitignore
├── README.md
└── MYLIFE.md               # This file
```

---

## Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/yourusername/mylife.git
cd mylife

# 2. Install dependencies
npm install

# 3. Run the dev server
npm run dev

# 4. (Optional) Seed with sample contacts
npx ts-node scripts/seed.ts
```

The SQLite database file (`mylife.db`) is created automatically on first run and is excluded from git.

---

## Roadmap

- [x] Project setup & architecture
- [ ] Phase 1: CRM contacts list + search
- [ ] Phase 1: Contact detail page + edit form
- [ ] Phase 1: Notes log per contact
- [ ] Phase 1: Follow-up reminders + badges
- [ ] Phase 2: Daily habit tracker
- [ ] Phase 2: Mood log + history chart
- [ ] Phase 2: Goals tracker
- [ ] Phase 3: Reading tracker (books, progress, ratings)
- [ ] Phase 3: Reading stats + yearly summary

---

## Design Principles

- **Offline first** — works with zero internet connection
- **No AI dependencies** — all features are deterministic and self-contained
- **Modular** — each section (CRM, Dashboard, Reading) is independently usable
- **Private by default** — your data never leaves your machine
- **GitHub-friendly** — clean structure, no secrets committed, easy to fork and extend
