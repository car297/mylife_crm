import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { BookNote } from '@/lib/types'

type Params = { params: Promise<{ id: string; noteId: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const { id, noteId } = await params
  const db = getDb()
  const { content, page } = await req.json()

  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })

  db.prepare(
    'UPDATE book_notes SET content = ?, page = ? WHERE id = ? AND book_id = ?'
  ).run(content.trim(), page ?? null, noteId, id)

  const note = db.prepare('SELECT * FROM book_notes WHERE id = ?').get(noteId) as BookNote | undefined
  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(note)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id, noteId } = await params
  const db = getDb()
  db.prepare('DELETE FROM book_notes WHERE id = ? AND book_id = ?').run(noteId, id)
  return new NextResponse(null, { status: 204 })
}
