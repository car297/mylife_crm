import { Book, BookStatus } from '@/lib/types'
import StarRating from './StarRating'

const STATUS_STYLES: Record<BookStatus, string> = {
  reading: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400',
  want_to_read: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400',
  finished: 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400',
  abandoned: 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
}

const STATUS_LABELS: Record<BookStatus, string> = {
  reading: 'Reading',
  want_to_read: 'Want to read',
  finished: 'Finished',
  abandoned: 'Abandoned',
}

interface Props {
  book: Book
}

export default function BookCard({ book }: Props) {
  const pct = book.total_pages && book.total_pages > 0
    ? Math.min(100, Math.round((book.current_page / book.total_pages) * 100))
    : null

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all cursor-pointer">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-gray-100 leading-snug">{book.title}</span>
          </div>
          {book.author && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{book.author}</p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[book.status]}`}>
              {STATUS_LABELS[book.status]}
            </span>
            {book.genre && (
              <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                {book.genre}
              </span>
            )}
          </div>
          {pct !== null && (book.status === 'reading' || book.status === 'finished') && (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                  <div
                    className="bg-indigo-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 shrink-0">{pct}%</span>
              </div>
              {book.total_pages && (
                <p className="text-xs text-gray-400 dark:text-gray-600 mt-0.5">
                  p. {book.current_page} / {book.total_pages}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="shrink-0 text-right space-y-1">
          {book.rating ? (
            <StarRating value={book.rating} size="sm" />
          ) : null}
          {book.finished_at && (
            <p className="text-xs text-gray-400">{book.finished_at.split('T')[0]}</p>
          )}
        </div>
      </div>
    </div>
  )
}
