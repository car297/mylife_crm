import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { BookNote } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const notes = db.prepare(
    'SELECT * FROM book_notes WHERE book_id = ? ORDER BY created_at DESC'
  ).all(id) as BookNote[]
  return NextResponse.json(notes)
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const { content, page } = await req.json()

  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })

  const book = db.prepare('SELECT id FROM books WHERE id = ?').get(id)
  if (!book) return NextResponse.json({ error: 'Book not found' }, { status: 404 })

  const now = new Date().toISOString()
  const result = db.prepare(
    'INSERT INTO book_notes (book_id, content, page, created_at) VALUES (?, ?, ?, ?)'
  ).run(id, content.trim(), page ?? null, now)

  const note = db.prepare('SELECT * FROM book_notes WHERE id = ?').get(result.lastInsertRowid) as BookNote
  return NextResponse.json(note, { status: 201 })
}
