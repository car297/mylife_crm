import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { MoodLog } from '@/lib/types'

export async function GET(req: NextRequest) {
  const db = getDb()
  const { searchParams } = new URL(req.url)
  const days = parseInt(searchParams.get('days') ?? '14')

  const logs = db.prepare(
    'SELECT * FROM mood_logs ORDER BY date DESC LIMIT ?'
  ).all(days) as MoodLog[]

  return NextResponse.json(logs)
}

export async function POST(req: NextRequest) {
  const db = getDb()
  const { mood, note, date } = await req.json()

  if (!mood || mood < 1 || mood > 5) return NextResponse.json({ error: 'mood must be 1–5' }, { status: 400 })
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

  const now = new Date().toISOString()
  db.prepare(`
    INSERT INTO mood_logs (mood, note, date, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET mood = excluded.mood, note = excluded.note
  `).run(mood, note ?? null, date, now)

  const entry = db.prepare('SELECT * FROM mood_logs WHERE date = ?').get(date) as MoodLog
  return NextResponse.json(entry)
}
