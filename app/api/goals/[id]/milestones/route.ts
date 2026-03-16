import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { GoalMilestone } from '@/lib/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const milestones = db.prepare(
    'SELECT * FROM goal_milestones WHERE goal_id = ? ORDER BY created_at ASC'
  ).all(id) as GoalMilestone[]
  return NextResponse.json(milestones)
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const { title, description, due_date } = await req.json()

  if (!title?.trim()) return NextResponse.json({ error: 'Title required' }, { status: 400 })

  const goal = db.prepare('SELECT id FROM goals WHERE id = ?').get(id)
  if (!goal) return NextResponse.json({ error: 'Goal not found' }, { status: 404 })

  const result = db.prepare(
    'INSERT INTO goal_milestones (goal_id, title, description, due_date) VALUES (?, ?, ?, ?)'
  ).run(id, title.trim(), description?.trim() || null, due_date || null)

  const milestone = db.prepare('SELECT * FROM goal_milestones WHERE id = ?').get(result.lastInsertRowid) as GoalMilestone
  return NextResponse.json(milestone, { status: 201 })
}
