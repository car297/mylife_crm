import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { GoalEntry } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const entries = db.prepare(
    'SELECT * FROM goal_entries WHERE goal_id = ? ORDER BY created_at DESC'
  ).all(id) as GoalEntry[]
  return NextResponse.json(entries)
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const { content } = await req.json()

  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })

  const goal = db.prepare('SELECT id FROM goals WHERE id = ?').get(id)
  if (!goal) return NextResponse.json({ error: 'Goal not found' }, { status: 404 })

  const result = db.prepare(
    'INSERT INTO goal_entries (goal_id, content) VALUES (?, ?)'
  ).run(id, content.trim())

  const entry = db.prepare('SELECT * FROM goal_entries WHERE id = ?').get(result.lastInsertRowid) as GoalEntry
  return NextResponse.json(entry, { status: 201 })
}
