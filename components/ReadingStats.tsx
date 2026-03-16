'use client'

import { useEffect, useState } from 'react'
import { ReadingStats } from '@/lib/types'

const STATUS_LABELS: Record<string, string> = {
  reading: 'Reading',
  want_to_read: 'Want to read',
  finished: 'Finished',
  abandoned: 'Abandoned',
}

export default function ReadingStatsPanel() {
  const [stats, setStats] = useState<ReadingStats | null>(null)

  useEffect(() => {
    fetch('/api/books/stats').then(r => r.json()).then(setStats)
  }, [])

  if (!stats) return <p className="text-sm text-gray-400">Loading…</p>

  const maxYear = Math.max(...stats.by_year.map(y => y.count), 1)

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Books finished', value: stats.total_finished },
          { label: `Finished in ${new Date().getFullYear()}`, value: stats.finished_this_year },
          { label: 'Pages read', value: stats.total_pages_read.toLocaleString() },
          { label: 'Avg rating', value: stats.avg_rating ? `${stats.avg_rating} ★` : '—' },
        ].map(card => (
          <div
            key={card.label}
            className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center"
          >
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{card.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Books per year chart */}
      {stats.by_year.length > 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Books finished per year</h3>
          <div className="flex items-end gap-2 h-28">
            {stats.by_year.map(({ year, count }) => (
              <div key={year} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{count}</span>
                <div
                  className="w-full bg-indigo-500 rounded-t"
                  style={{ height: `${(count / maxYear) * 80}px` }}
                />
                <span className="text-xs text-gray-400 dark:text-gray-600 truncate w-full text-center">
                  {year}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* By status */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">By status</h3>
          {stats.by_status.length === 0 ? (
            <p className="text-sm text-gray-400">No books yet.</p>
          ) : (
            <ul className="space-y-2">
              {stats.by_status.map(({ status, count }) => (
                <li key={status} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    {STATUS_LABELS[status] ?? status}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* By genre */}
        {stats.by_genre.length > 0 && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">By genre</h3>
            <ul className="space-y-2">
              {stats.by_genre.map(({ genre, count }) => (
                <li key={genre} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{genre}</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
