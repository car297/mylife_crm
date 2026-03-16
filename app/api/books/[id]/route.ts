import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Book } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id) as Book | undefined
  if (!book) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(book)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const body = await req.json()

  const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id) as Book | undefined
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE books SET
      title = ?, author = ?, genre = ?, total_pages = ?, current_page = ?,
      status = ?, rating = ?, started_at = ?, finished_at = ?, updated_at = ?
    WHERE id = ?
  `).run(
    body.title ?? existing.title,
    body.author !== undefined ? body.author : existing.author,
    body.genre !== undefined ? body.genre : existing.genre,
    body.total_pages !== undefined ? body.total_pages : existing.total_pages,
    body.current_page !== undefined ? body.current_page : existing.current_page,
    body.status ?? existing.status,
    body.rating !== undefined ? body.rating : existing.rating,
    body.started_at !== undefined ? body.started_at : existing.started_at,
    body.finished_at !== undefined ? body.finished_at : existing.finished_at,
    now, id
  )

  const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(id) as Book
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const existing = db.prepare('SELECT id FROM books WHERE id = ?').get(id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  db.prepare('DELETE FROM books WHERE id = ?').run(id)
  return NextResponse.json({ success: true })
}
