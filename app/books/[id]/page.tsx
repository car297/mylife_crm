'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Book, BookNote, BookStatus } from '@/lib/types'
import StarRating from '@/components/StarRating'

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const LABEL = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [book, setBook] = useState<Book | null>(null)
  const [notes, setNotes] = useState<BookNote[]>([])
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Partial<Book & { total_pages_str: string; current_page_str: string }>>({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [notePage, setNotePage] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [progressInput, setProgressInput] = useState('')
  const [savingProgress, setSavingProgress] = useState(false)
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null)
  const [editNoteText, setEditNoteText] = useState('')
  const [editNotePage, setEditNotePage] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  async function fetchBook() {
    const res = await fetch(`/api/books/${id}`)
    if (!res.ok) { router.push('/books'); return }
    const data: Book = await res.json()
    setBook(data)
    setForm({ ...data, total_pages_str: data.total_pages?.toString() ?? '', current_page_str: data.current_page.toString() })
    setProgressInput(data.current_page.toString())
  }

  async function fetchNotes() {
    const res = await fetch(`/api/books/${id}/notes`)
    setNotes(await res.json())
  }

  useEffect(() => { fetchBook(); fetchNotes() }, [id])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/books/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        total_pages: form.total_pages_str ? parseInt(form.total_pages_str) : null,
        current_page: form.current_page_str ? parseInt(form.current_page_str) : 0,
      }),
    })
    if (res.ok) { setBook(await res.json()); setEditing(false) }
    setSaving(false)
  }

  async function handleRating(rating: number) {
    const res = await fetch(`/api/books/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: rating || null }),
    })
    if (res.ok) setBook(await res.json())
  }

  async function handleProgressSave(e: React.FormEvent) {
    e.preventDefault()
    setSavingProgress(true)
    const pg = parseInt(progressInput) || 0
    const res = await fetch(`/api/books/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_page: pg }),
    })
    if (res.ok) setBook(await res.json())
    setSavingProgress(false)
  }

  async function handleDelete() {
    if (!confirm(`Delete "${book?.title}"? This cannot be undone.`)) return
    setDeleting(true)
    await fetch(`/api/books/${id}`, { method: 'DELETE' })
    router.push('/books')
  }

  function startEditNote(note: BookNote) {
    setEditingNoteId(note.id)
    setEditNoteText(note.content)
    setEditNotePage(note.page?.toString() ?? '')
  }

  async function handleEditNote(e: React.FormEvent) {
    e.preventDefault()
    if (!editingNoteId || !editNoteText.trim()) return
    setSavingNote(true)
    const res = await fetch(`/api/books/${id}/notes/${editingNoteId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: editNoteText, page: editNotePage ? parseInt(editNotePage) : null }),
    })
    if (res.ok) { setEditingNoteId(null); fetchNotes() }
    setSavingNote(false)
  }

  async function handleDeleteNote(noteId: number) {
    if (!confirm('Delete this note?')) return
    await fetch(`/api/books/${id}/notes/${noteId}`, { method: 'DELETE' })
    fetchNotes()
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteText.trim()) return
    setAddingNote(true)
    const res = await fetch(`/api/books/${id}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: noteText, page: notePage ? parseInt(notePage) : null }),
    })
    if (res.ok) { setNoteText(''); setNotePage(''); fetchNotes() }
    setAddingNote(false)
  }

  if (!book) return <p className="text-sm text-gray-400">Loading…</p>

  const pct = book.total_pages && book.total_pages > 0
    ? Math.min(100, Math.round((book.current_page / book.total_pages) * 100))
    : null

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <Link href="/books" className="text-sm text-indigo-600 hover:underline">← Back to books</Link>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm mb-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold leading-tight">{book.title}</h1>
            {book.author && <p className="text-gray-500 dark:text-gray-400 mt-0.5">{book.author}</p>}
          </div>
          <div className="flex gap-2 shrink-0 ml-4">
            <button
              onClick={() => { setEditing(!editing); setForm({ ...book, total_pages_str: book.total_pages?.toString() ?? '', current_page_str: book.current_page.toString() }) }}
              className="text-sm px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-sm px-3 py-1.5 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={LABEL}>Title *</label>
              <input required value={form.title ?? ''} onChange={e => setForm({ ...form, title: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Author</label>
              <input value={form.author ?? ''} onChange={e => setForm({ ...form, author: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Genre</label>
              <input value={form.genre ?? ''} onChange={e => setForm({ ...form, genre: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Total pages</label>
              <input type="number" min="1" value={form.total_pages_str ?? ''} onChange={e => setForm({ ...form, total_pages_str: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Status</label>
              <select value={form.status ?? 'want_to_read'} onChange={e => setForm({ ...form, status: e.target.value as BookStatus })} className={INPUT}>
                <option value="want_to_read">Want to read</option>
                <option value="reading">Reading</option>
                <option value="finished">Finished</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </div>
            <div>
              <label className={LABEL}>Started</label>
              <input type="date" value={form.started_at ?? ''} onChange={e => setForm({ ...form, started_at: e.target.value || null })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Finished</label>
              <input type="date" value={form.finished_at ?? ''} onChange={e => setForm({ ...form, finished_at: e.target.value || null })} className={INPUT} />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Meta */}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {book.genre && (<><dt className="text-gray-500 dark:text-gray-400 font-medium">Genre</dt><dd>{book.genre}</dd></>)}
              <dt className="text-gray-500 dark:text-gray-400 font-medium">Status</dt>
              <dd className="capitalize">{book.status.replace('_', ' ')}</dd>
              {book.started_at && (<><dt className="text-gray-500 dark:text-gray-400 font-medium">Started</dt><dd>{book.started_at}</dd></>)}
              {book.finished_at && (<><dt className="text-gray-500 dark:text-gray-400 font-medium">Finished</dt><dd>{book.finished_at}</dd></>)}
            </dl>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Rating</span>
              <StarRating value={book.rating} onChange={handleRating} />
              {book.rating && <span className="text-sm text-gray-400">{book.rating}/5</span>}
            </div>

            {/* Progress */}
            {(book.status === 'reading' || book.status === 'finished') && book.total_pages && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                    <div
                      className="bg-indigo-500 h-2 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">{pct}%</span>
                </div>
                <form onSubmit={handleProgressSave} className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Page</span>
                  <input
                    type="number"
                    min="0"
                    max={book.total_pages}
                    value={progressInput}
                    onChange={e => setProgressInput(e.target.value)}
                    className="w-20 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400">of {book.total_pages}</span>
                  <button type="submit" disabled={savingProgress} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50">
                    {savingProgress ? 'Saving…' : 'Update'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Notes</h2>
        <form onSubmit={handleAddNote} className="mb-5">
          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            rows={3}
            placeholder="Thoughts, quotes, observations…"
            className={`${INPUT} resize-none mb-2`}
          />
          <div className="flex items-center gap-3 justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Page</span>
              <input
                type="number"
                min="1"
                value={notePage}
                onChange={e => setNotePage(e.target.value)}
                className="w-20 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="optional"
              />
            </div>
            <button
              type="submit"
              disabled={addingNote || !noteText.trim()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {addingNote ? 'Adding…' : 'Add Note'}
            </button>
          </div>
        </form>

        {notes.length === 0 ? (
          <p className="text-sm text-gray-400">No notes yet.</p>
        ) : (
          <ol className="space-y-4">
            {notes.map(note => (
              <li key={note.id} className="border-l-2 border-indigo-200 dark:border-indigo-800 pl-4">
                {editingNoteId === note.id ? (
                  <form onSubmit={handleEditNote} className="space-y-2">
                    <textarea
                      value={editNoteText}
                      onChange={e => setEditNoteText(e.target.value)}
                      rows={3}
                      className={`${INPUT} resize-none`}
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Page</span>
                      <input
                        type="number"
                        min="1"
                        value={editNotePage}
                        onChange={e => setEditNotePage(e.target.value)}
                        className="w-20 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="optional"
                      />
                      <button type="submit" disabled={savingNote} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50">
                        {savingNote ? 'Saving…' : 'Save'}
                      </button>
                      <button type="button" onClick={() => setEditingNoteId(null)} className="text-sm text-gray-400 hover:underline">
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{note.content}</p>
                    <div className="flex gap-3 mt-1 items-center">
                      {note.page && (
                        <span className="text-xs text-indigo-500 dark:text-indigo-400">p. {note.page}</span>
                      )}
                      <time className="text-xs text-gray-400">
                        {new Date(note.created_at).toLocaleString()}
                      </time>
                      <button onClick={() => startEditNote(note)} className="text-xs text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteNote(note.id)} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
