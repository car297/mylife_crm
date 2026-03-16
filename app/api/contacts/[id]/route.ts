import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Contact, ContactInput } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Contact | undefined
  if (!contact) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(contact)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const body: Partial<ContactInput> = await req.json()

  const existing = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Contact | undefined
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE contacts SET
      name = ?,
      email = ?,
      phone = ?,
      company = ?,
      relationship = ?,
      tags = ?,
      follow_up_date = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    body.name ?? existing.name,
    body.email ?? existing.email,
    body.phone ?? existing.phone,
    body.company ?? existing.company,
    body.relationship ?? existing.relationship,
    body.tags ?? existing.tags,
    body.follow_up_date !== undefined ? body.follow_up_date : existing.follow_up_date,
    now,
    id
  )

  const updated = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Contact
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const existing = db.prepare('SELECT id FROM contacts WHERE id = ?').get(id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  db.prepare('DELETE FROM contacts WHERE id = ?').run(id)
  return NextResponse.json({ success: true })
}
