import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  const db = getDb()
  const thisYear = new Date().getFullYear().toString()

  const total_finished = (db.prepare(
    "SELECT COUNT(*) as n FROM books WHERE status = 'finished'"
  ).get() as { n: number }).n

  const finished_this_year = (db.prepare(
    "SELECT COUNT(*) as n FROM books WHERE status = 'finished' AND substr(finished_at, 1, 4) = ?"
  ).get(thisYear) as { n: number }).n

  const ratingRow = db.prepare(
    "SELECT AVG(rating) as avg FROM books WHERE status = 'finished' AND rating IS NOT NULL"
  ).get() as { avg: number | null }

  const pagesRow = db.prepare(
    "SELECT SUM(total_pages) as total FROM books WHERE status = 'finished' AND total_pages IS NOT NULL"
  ).get() as { total: number | null }

  const by_year = db.prepare(`
    SELECT substr(finished_at, 1, 4) as year, COUNT(*) as count
    FROM books WHERE status = 'finished' AND finished_at IS NOT NULL
    GROUP BY year ORDER BY year ASC
  `).all() as { year: string; count: number }[]

  const by_genre = db.prepare(`
    SELECT genre, COUNT(*) as count
    FROM books WHERE genre IS NOT NULL
    GROUP BY genre ORDER BY count DESC
  `).all() as { genre: string; count: number }[]

  const by_status = db.prepare(
    'SELECT status, COUNT(*) as count FROM books GROUP BY status'
  ).all() as { status: string; count: number }[]

  return NextResponse.json({
    total_finished,
    finished_this_year,
    avg_rating: ratingRow.avg ? Math.round(ratingRow.avg * 10) / 10 : null,
    total_pages_read: pagesRow.total ?? 0,
    by_year: by_year.map(r => ({ year: parseInt(r.year), count: r.count })),
    by_genre,
    by_status,
  })
}
