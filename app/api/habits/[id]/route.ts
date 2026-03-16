import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

type Params = { params: Promise<{ id: string }> }

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const db = getDb()
  const existing = db.prepare('SELECT id FROM habits WHERE id = ?').get(id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  db.prepare('DELETE FROM habits WHERE id = ?').run(id)
  return NextResponse.json({ success: true })
}
