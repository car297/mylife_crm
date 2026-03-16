'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Contact, RelationshipType } from '@/lib/types'
import ContactCard from '@/components/ContactCard'

const RELATIONSHIP_OPTIONS: RelationshipType[] = ['friend', 'work', 'family', 'other']

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  company: '',
  relationship: 'other' as RelationshipType,
  tags: '',
  follow_up_date: '',
}

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const LABEL = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

export default function CRMPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [search, setSearch] = useState('')
  const [relationshipFilter, setRelationshipFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  async function fetchContacts() {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (relationshipFilter) params.set('relationship', relationshipFilter)
    const res = await fetch(`/api/contacts?${params}`)
    const data = await res.json()
    setContacts(data)
    setLoading(false)
  }

  useEffect(() => {
    setLoading(true)
    fetchContacts()
  }, [search, relationshipFilter])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setForm(EMPTY_FORM)
      setShowForm(false)
      fetchContacts()
    }
    setSaving(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Contacts</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add Contact'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">New Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL}>Name *</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className={INPUT}
                placeholder="Full name"
              />
            </div>
            <div>
              <label className={LABEL}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className={INPUT}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className={LABEL}>Phone</label>
              <input
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className={INPUT}
                placeholder="+1 555 000 0000"
              />
            </div>
            <div>
              <label className={LABEL}>Company</label>
              <input
                value={form.company}
                onChange={e => setForm({ ...form, company: e.target.value })}
                className={INPUT}
                placeholder="Acme Inc."
              />
            </div>
            <div>
              <label className={LABEL}>Relationship</label>
              <select
                value={form.relationship}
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
                value={form.follow_up_date}
                onChange={e => setForm({ ...form, follow_up_date: e.target.value })}
                className={INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL}>Tags</label>
              <input
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
                className={INPUT}
                placeholder="mentor, investor, close (comma-separated)"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Save Contact'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          placeholder="Search by name or company…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={`flex-1 ${INPUT}`}
        />
        <select
          value={relationshipFilter}
          onChange={e => setRelationshipFilter(e.target.value)}
          className={INPUT}
        >
          <option value="">All relationships</option>
          {RELATIONSHIP_OPTIONS.map(r => (
            <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Contact list */}
      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : contacts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No contacts yet.</p>
          <p className="text-sm mt-1">Add your first contact to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map(c => (
            <Link key={c.id} href={`/crm/${c.id}`}>
              <ContactCard contact={c} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
