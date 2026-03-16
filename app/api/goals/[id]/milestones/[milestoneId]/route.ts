import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { GoalMilestone } from '@/lib/types'

type Params = { params: Promise<{ id: string; milestoneId: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const { id, milestoneId } = await params
  const db = getDb()
  const body = await req.json()

  const existing = db.prepare(
    'SELECT * FROM goal_milestones WHERE id = ? AND goal_id = ?'
  ).get(milestoneId, id) as GoalMilestone | undefined
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  db.prepare(
    'UPDATE goal_milestones SET title = ?, description = ?, due_date = ?, completed = ? WHERE id = ?'
  ).run(
    body.title !== undefined ? body.title : existing.title,
    body.description !== undefined ? (body.description?.trim() || null) : existing.description,
    body.due_date !== undefined ? (body.due_date || null) : existing.due_date,
    body.completed !== undefined ? (body.completed ? 1 : 0) : existing.completed,
    milestoneId
  )

  const updated = db.prepare('SELECT * FROM goal_milestones WHERE id = ?').get(milestoneId) as GoalMilestone
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id, milestoneId } = await params
  const db = getDb()
  db.prepare('DELETE FROM goal_milestones WHERE id = ? AND goal_id = ?').run(milestoneId, id)
  return new NextResponse(null, { status: 204 })
}
