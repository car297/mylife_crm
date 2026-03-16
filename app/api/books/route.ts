import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Book } from '@/lib/types'

export async function GET(req: NextRequest) {
  const db = getDb()
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const search = searchParams.get('search') ?? ''

  let query = 'SELECT * FROM books WHERE 1=1'
  const params: (string)[] = []

  if (status) {
    query += ' AND status = ?'
    params.push(status)
  }
  if (search) {
    query += ' AND (title LIKE ? OR author LIKE ?)'
    params.push(`%${search}%`, `%${search}%`)
  }

  query += ' ORDER BY updated_at DESC'

  const books = db.prepare(query).all(...params) as Book[]
  return NextResponse.json(books)
}

export async function POST(req: NextRequest) {
  const db = getDb()
  const body = await req.json()

  if (!body.title?.trim()) return NextResponse.json({ error: 'Title required' }, { status: 400 })

  const now = new Date().toISOString()
  const result = db.prepare(`
    INSERT INTO books (title, author, genre, total_pages, current_page, status, rating, started_at, finished_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.title.trim(),
    body.author ?? null,
    body.genre ?? null,
    body.total_pages ?? null,
    body.current_page ?? 0,
    body.status ?? 'want_to_read',
    body.rating ?? null,
    body.started_at ?? null,
    body.finished_at ?? null,
    now, now
  )

  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid) as Book
  return NextResponse.json(book, { status: 201 })
}
