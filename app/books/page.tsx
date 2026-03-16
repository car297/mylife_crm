'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Book, BookStatus } from '@/lib/types'
import BookCard from '@/components/BookCard'
import ReadingStats from '@/components/ReadingStats'

type Tab = BookStatus | 'all' | 'stats'

const TABS: { value: Tab; label: string; icon: string }[] = [
  { value: 'reading', label: 'Reading', icon: '📖' },
  { value: 'want_to_read', label: 'Want to read', icon: '📋' },
  { value: 'finished', label: 'Finished', icon: '✅' },
  { value: 'all', label: 'All', icon: '📚' },
  { value: 'stats', label: 'Stats', icon: '📊' },
]

const EMPTY = {
  title: '', author: '', genre: '', total_pages: '', status: 'want_to_read' as BookStatus,
}

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const LABEL = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

export default function BooksPage() {
  const [tab, setTab] = useState<Tab>('reading')
  const [books, setBooks] = useState<Book[]>([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  async function fetchBooks() {
    const params = new URLSearchParams()
    if (tab !== 'all' && tab !== 'stats') params.set('status', tab)
    if (search) params.set('search', search)
    const res = await fetch(`/api/books?${params}`)
    setBooks(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    if (tab === 'stats') return
    setLoading(true)
    fetchBooks()
  }, [tab, search])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        total_pages: form.total_pages ? parseInt(form.total_pages) : null,
      }),
    })
    setForm(EMPTY)
    setShowForm(false)
    fetchBooks()
    setSaving(false)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reading</h1>
        {tab !== 'stats' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {showForm ? 'Cancel' : '+ Add Book'}
          </button>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 mb-5 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.value}
            onClick={() => { setTab(t.value); setShowForm(false) }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.value
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stats' ? (
        <ReadingStats />
      ) : (
        <>
          {showForm && (
            <form onSubmit={handleAdd} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 mb-5 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Add Book</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={LABEL}>Title *</label>
                  <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={INPUT} placeholder="Book title" />
                </div>
                <div>
                  <label className={LABEL}>Author</label>
                  <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className={INPUT} placeholder="Author name" />
                </div>
                <div>
                  <label className={LABEL}>Genre</label>
                  <input value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })} className={INPUT} placeholder="Fiction, Non-fiction…" />
                </div>
                <div>
                  <label className={LABEL}>Pages</label>
                  <input type="number" min="1" value={form.total_pages} onChange={e => setForm({ ...form, total_pages: e.target.value })} className={INPUT} placeholder="320" />
                </div>
                <div>
                  <label className={LABEL}>Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as BookStatus })} className={INPUT}>
                    <option value="want_to_read">Want to read</option>
                    <option value="reading">Reading</option>
                    <option value="finished">Finished</option>
                    <option value="abandoned">Abandoned</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                  {saving ? 'Saving…' : 'Save Book'}
                </button>
              </div>
            </form>
          )}

          {/* Search */}
          <div className="mb-4">
            <input
              type="search"
              placeholder="Search by title or author…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={INPUT}
            />
          </div>

          {loading ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : books.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg">No books here yet.</p>
              <p className="text-sm mt-1">Add your first book to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {books.map(b => (
                <Link key={b.id} href={`/books/${b.id}`}>
                  <BookCard book={b} />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
