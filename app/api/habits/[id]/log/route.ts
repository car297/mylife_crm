import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const { date, completed } = await req.json()

  if (!date) return NextResponse.json({ error: 'Date required' }, { status: 400 })

  if (completed) {
    db.prepare(
      'INSERT OR IGNORE INTO habit_logs (habit_id, date) VALUES (?, ?)'
    ).run(id, date)
  } else {
    db.prepare(
      'DELETE FROM habit_logs WHERE habit_id = ? AND date = ?'
    ).run(id, date)
  }

  return NextResponse.json({ success: true })
}
