import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { GoalEntry } from '@/lib/types'

type Params = { params: Promise<{ id: string; entryId: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const { id, entryId } = await params
  const db = getDb()
  const { content } = await req.json()

  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })

  const existing = db.prepare('SELECT id FROM goal_entries WHERE id = ? AND goal_id = ?').get(entryId, id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  db.prepare('UPDATE goal_entries SET content = ? WHERE id = ?').run(content.trim(), entryId)

  const updated = db.prepare('SELECT * FROM goal_entries WHERE id = ?').get(entryId) as GoalEntry
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id, entryId } = await params
  const db = getDb()
  db.prepare('DELETE FROM goal_entries WHERE id = ? AND goal_id = ?').run(entryId, id)
  return new NextResponse(null, { status: 204 })
}
