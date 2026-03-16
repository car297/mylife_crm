'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Contact, Note, RelationshipType } from '@/lib/types'
import NotesList from '@/components/NotesList'
import FollowUpBadge from '@/components/FollowUpBadge'

const RELATIONSHIP_OPTIONS: RelationshipType[] = ['friend', 'work', 'family', 'other']

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const LABEL = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

export default function ContactDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [contact, setContact] = useState<Contact | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Partial<Contact>>({})
  const [saving, setSaving] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function fetchContact() {
    const res = await fetch(`/api/contacts/${id}`)
    if (!res.ok) { router.push('/crm'); return }
    const data: Contact = await res.json()
    setContact(data)
    setForm(data)
  }

  async function fetchNotes() {
    const res = await fetch(`/api/contacts/${id}/notes`)
    setNotes(await res.json())
  }

  useEffect(() => {
    fetchContact()
    fetchNotes()
  }, [id])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/contacts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setContact(await res.json())
      setEditing(false)
    }
    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm(`Delete ${contact?.name}? This cannot be undone.`)) return
    setDeleting(true)
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
    router.push('/crm')
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteText.trim()) return
    setAddingNote(true)
    const res = await fetch(`/api/contacts/${id}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: noteText }),
    })
    if (res.ok) {
      setNoteText('')
      fetchNotes()
    }
    setAddingNote(false)
  }

  if (!contact) {
    return <p className="text-gray-400 text-sm">Loading…</p>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <Link href="/crm" className="text-sm text-indigo-600 hover:underline">← Back to contacts</Link>
      </div>

      {/* Contact header */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{contact.name}</h1>
            {contact.company && <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{contact.company}</p>}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setEditing(!editing); setForm(contact) }}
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
            <div>
              <label className={LABEL}>Name *</label>
              <input
                required
                value={form.name ?? ''}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL}>Email</label>
              <input
                type="email"
                value={form.email ?? ''}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL}>Phone</label>
              <input
                value={form.phone ?? ''}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL}>Company</label>
              <input
                value={form.company ?? ''}
                onChange={e => setForm({ ...form, company: e.target.value })}
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL}>Relationship</label>
              <select
                value={form.relationship ?? 'other'}
                onChange={e => setForm({ ...form, relationship: e.target.value as RelationshipType })}
                className={INPUT}
              >
                {RELATIONSHIP_OPTIONS.map(r => (
                  <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Follow-up Date</label>
              <input
                type="date"
                value={form.follow_up_date ?? ''}
                onChange={e => setForm({ ...form, follow_up_date: e.target.value || null })}
                className={INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL}>Tags</label>
              <input
                value={form.tags ?? ''}
                onChange={e => setForm({ ...form, tags: e.target.value })}
                className={INPUT}
                placeholder="comma-separated"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {contact.email && (
              <>
                <dt className="text-gray-500 dark:text-gray-400 font-medium">Email</dt>
                <dd><a href={`mailto:${contact.email}`} className="text-indigo-600 hover:underline">{contact.email}</a></dd>
              </>
            )}
            {contact.phone && (
              <>
                <dt className="text-gray-500 dark:text-gray-400 font-medium">Phone</dt>
                <dd>{contact.phone}</dd>
              </>
            )}
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Relationship</dt>
            <dd className="capitalize">{contact.relationship}</dd>
            {contact.tags && (
              <>
                <dt className="text-gray-500 dark:text-gray-400 font-medium">Tags</dt>
                <dd className="flex flex-wrap gap-1">
                  {contact.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                    <span key={tag} className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full px-2 py-0.5 text-xs">{tag}</span>
                  ))}
                </dd>
              </>
            )}
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Follow-up</dt>
            <dd><FollowUpBadge date={contact.follow_up_date} /></dd>
          </dl>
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
            placeholder="Add a note about this contact…"
            className={`${INPUT} resize-none`}
          />
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={addingNote || !noteText.trim()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {addingNote ? 'Adding…' : 'Add Note'}
            </button>
          </div>
        </form>
        <NotesList notes={notes} />
      </div>
    </div>
  )
}
