import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Goal } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(id) as Goal | undefined
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(goal)
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const body = await req.json()

  const existing = db.prepare('SELECT * FROM goals WHERE id = ?').get(id) as Goal | undefined
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE goals SET title = ?, description = ?, target_date = ?, status = ?, progress_override = ?, updated_at = ?
    WHERE id = ?
  `).run(
    body.title ?? existing.title,
    body.description !== undefined ? body.description : existing.description,
    body.target_date !== undefined ? body.target_date : existing.target_date,
    body.status ?? existing.status,
    body.progress_override !== undefined ? body.progress_override : existing.progress_override,
    now,
    id
  )

  const updated = db.prepare('SELECT * FROM goals WHERE id = ?').get(id) as Goal
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const existing = db.prepare('SELECT id FROM goals WHERE id = ?').get(id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  db.prepare('DELETE FROM goals WHERE id = ?').run(id)
  return NextResponse.json({ success: true })
}
