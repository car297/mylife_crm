import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Goal } from '@/lib/types'

export async function GET() {
  const db = getDb()
  const goals = db.prepare(
    `SELECT * FROM goals ORDER BY
      CASE status WHEN 'active' THEN 0 WHEN 'completed' THEN 1 ELSE 2 END,
      created_at DESC`
  ).all() as Goal[]
  return NextResponse.json(goals)
}

export async function POST(req: NextRequest) {
  const db = getDb()
  const { title, description, target_date } = await req.json()
  if (!title?.trim()) return NextResponse.json({ error: 'Title required' }, { status: 400 })

  const now = new Date().toISOString()
  const result = db.prepare(
    'INSERT INTO goals (title, description, target_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(title.trim(), description ?? null, target_date ?? null, now, now)

  const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(result.lastInsertRowid) as Goal
  return NextResponse.json(goal, { status: 201 })
}
