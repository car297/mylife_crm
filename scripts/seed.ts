import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'mylife.db')
const db = new Database(DB_PATH)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Init schema
db.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT,
    phone         TEXT,
    company       TEXT,
    relationship  TEXT NOT NULL DEFAULT 'other',
    tags          TEXT,
    follow_up_date TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id  INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

const today = new Date()
const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 5)
const nextMonth = new Date(today); nextMonth.setDate(today.getDate() + 30)

function isoDate(d: Date) {
  return d.toISOString().split('T')[0]
}

const contacts = [
  {
    name: 'Sarah Chen',
    email: 'sarah.chen@example.com',
    phone: '+1 415 555 0101',
    company: 'Acme Corp',
    relationship: 'work',
    tags: 'engineering,manager',
    follow_up_date: isoDate(yesterday), // overdue
  },
  {
    name: 'Marcus Rivera',
    email: 'marcus@example.com',
    phone: '+1 312 555 0202',
    company: null,
    relationship: 'friend',
    tags: 'college,close',
    follow_up_date: isoDate(nextWeek), // due soon
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@techco.io',
    phone: '+1 206 555 0303',
    company: 'TechCo',
    relationship: 'work',
    tags: 'investor,mentor',
    follow_up_date: isoDate(nextMonth), // upcoming
  },
  {
    name: 'James Okafor',
    email: 'james@family.net',
    phone: null,
    company: null,
    relationship: 'family',
    tags: 'brother',
    follow_up_date: null,
  },
  {
    name: 'Lena Müller',
    email: 'lena@freelance.de',
    phone: '+49 30 555 0404',
    company: 'Self-employed',
    relationship: 'other',
    tags: 'designer,freelancer',
    follow_up_date: null,
  },
]

const insertContact = db.prepare(`
  INSERT INTO contacts (name, email, phone, company, relationship, tags, follow_up_date, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`)

const insertNote = db.prepare(`
  INSERT INTO notes (contact_id, content, created_at)
  VALUES (?, ?, datetime('now', ?))
`)

const seedAll = db.transaction(() => {
  // Clear existing seed data (wipe all for idempotency)
  db.exec('DELETE FROM notes; DELETE FROM contacts;')

  for (const c of contacts) {
    const result = insertContact.run(
      c.name, c.email ?? null, c.phone ?? null, c.company ?? null,
      c.relationship, c.tags ?? null, c.follow_up_date ?? null
    )
    const contactId = result.lastInsertRowid

    // Add sample notes per contact
    if (c.name === 'Sarah Chen') {
      insertNote.run(contactId, 'Had a great 1:1 — she mentioned the team is expanding Q2. Ask about openings.', '-30 days')
      insertNote.run(contactId, 'Introduced me to the CTO at the networking event.', '-7 days')
    } else if (c.name === 'Marcus Rivera') {
      insertNote.run(contactId, 'Caught up over coffee. He\'s thinking about moving to Austin.', '-14 days')
    } else if (c.name === 'Priya Nair') {
      insertNote.run(contactId, 'Pitch feedback: liked the vision but wants clearer unit economics before Series A.', '-60 days')
      insertNote.run(contactId, 'Follow-up email sent with updated deck.', '-45 days')
      insertNote.run(contactId, 'Short call — she\'s supportive, intro to two angels pending.', '-20 days')
    }
  }
})

seedAll()

console.log(`✅ Seeded ${contacts.length} contacts with sample notes.`)
db.close()
