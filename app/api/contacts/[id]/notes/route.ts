import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Note } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const notes = db.prepare(
    'SELECT * FROM notes WHERE contact_id = ? ORDER BY created_at DESC'
  ).all(id) as Note[]
  return NextResponse.json(notes)
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const { content } = await req.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Content is required' }, { status: 400 })
  }

  const contact = db.prepare('SELECT id FROM contacts WHERE id = ?').get(id)
  if (!contact) return NextResponse.json({ error: 'Contact not found' }, { status: 404 })

  const now = new Date().toISOString()
  const result = db.prepare(
    'INSERT INTO notes (contact_id, content, created_at) VALUES (?, ?, ?)'
  ).run(id, content.trim(), now)

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid) as Note
  return NextResponse.json(note, { status: 201 })
}
