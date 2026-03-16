import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Contact, ContactInput } from '@/lib/types'

export async function GET(req: NextRequest) {
  const db = getDb()
  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') ?? ''
  const relationship = searchParams.get('relationship') ?? ''

  let query = 'SELECT * FROM contacts WHERE 1=1'
  const params: string[] = []

  if (search) {
    query += ' AND (name LIKE ? OR company LIKE ?)'
    params.push(`%${search}%`, `%${search}%`)
  }
  if (relationship) {
    query += ' AND relationship = ?'
    params.push(relationship)
  }

  query += ' ORDER BY name ASC'

  const contacts = db.prepare(query).all(...params) as Contact[]
  return NextResponse.json(contacts)
}

export async function POST(req: NextRequest) {
  const db = getDb()
  const body: ContactInput = await req.json()

  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }

  const now = new Date().toISOString()
  const result = db.prepare(`
    INSERT INTO contacts (name, email, phone, company, relationship, tags, follow_up_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.name.trim(),
    body.email ?? null,
    body.phone ?? null,
    body.company ?? null,
    body.relationship ?? 'other',
    body.tags ?? null,
    body.follow_up_date ?? null,
    now,
    now
  )

  const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid) as Contact
  return NextResponse.json(contact, { status: 201 })
}
