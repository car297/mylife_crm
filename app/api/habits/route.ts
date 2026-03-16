import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Habit, HabitWithStatus } from '@/lib/types'

export async function GET(req: NextRequest) {
  const db = getDb()
  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date') ?? new Date().toISOString().split('T')[0]

  // Last 7 days including today
  const last7Dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(date + 'T00:00:00')
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })

  const habits = db.prepare('SELECT * FROM habits ORDER BY created_at ASC').all() as Habit[]
  const placeholders = last7Dates.map(() => '?').join(',')

  const result: HabitWithStatus[] = habits.map(habit => {
    const logs = db.prepare(
      `SELECT date FROM habit_logs WHERE habit_id = ? AND date IN (${placeholders})`
    ).all(habit.id, ...last7Dates) as { date: string }[]
    const logDates = new Set(logs.map(l => l.date))
    return {
      ...habit,
      completed: logDates.has(date),
      last7: last7Dates.map(d => logDates.has(d)),
    }
  })

  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const db = getDb()
  const { name, emoji } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Name required' }, { status: 400 })

  const result = db.prepare(
    'INSERT INTO habits (name, emoji) VALUES (?, ?)'
  ).run(name.trim(), emoji ?? null)

  const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(result.lastInsertRowid) as Habit
  return NextResponse.json(habit, { status: 201 })
}
