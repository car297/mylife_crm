'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Goal, GoalStatus, GoalMilestone, GoalEntry } from '@/lib/types'

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const LABEL = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

const STATUS_STYLES: Record<GoalStatus, string> = {
  active: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400',
  completed: 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400',
  abandoned: 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
}

type MilestoneForm = { title: string; description: string; due_date: string }
const EMPTY_MILESTONE: MilestoneForm = { title: '', description: '', due_date: '' }

export default function GoalDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [goal, setGoal] = useState<Goal | null>(null)
  const [milestones, setMilestones] = useState<GoalMilestone[]>([])
  const [entries, setEntries] = useState<GoalEntry[]>([])

  // Goal editing
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<Partial<Goal>>({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Milestone add form
  const [showMilestoneForm, setShowMilestoneForm] = useState(false)
  const [milestoneForm, setMilestoneForm] = useState<MilestoneForm>(EMPTY_MILESTONE)
  const [addingMilestone, setAddingMilestone] = useState(false)

  // Milestone edit
  const [editingMilestoneId, setEditingMilestoneId] = useState<number | null>(null)
  const [editMilestoneForm, setEditMilestoneForm] = useState<MilestoneForm>(EMPTY_MILESTONE)

  // Progress override
  const [overrideInput, setOverrideInput] = useState<number | null>(null)
  const [savingOverride, setSavingOverride] = useState(false)

  // Journal entries
  const [entryText, setEntryText] = useState('')
  const [addingEntry, setAddingEntry] = useState(false)
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null)
  const [editEntryText, setEditEntryText] = useState('')
  const [savingEntry, setSavingEntry] = useState(false)

  async function fetchGoal() {
    const res = await fetch(`/api/goals/${id}`)
    if (!res.ok) { router.push('/dashboard'); return }
    const data: Goal = await res.json()
    setGoal(data)
    setEditForm(data)
    setOverrideInput(data.progress_override)
  }

  async function fetchMilestones() {
    const res = await fetch(`/api/goals/${id}/milestones`)
    setMilestones(await res.json())
  }

  async function fetchEntries() {
    const res = await fetch(`/api/goals/${id}/entries`)
    setEntries(await res.json())
  }

  useEffect(() => {
    fetchGoal()
    fetchMilestones()
    fetchEntries()
  }, [id])

  // --- Goal ---
  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    if (res.ok) { setGoal(await res.json()); setEditing(false) }
    setSaving(false)
  }

  async function setStatus(status: GoalStatus) {
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) setGoal(await res.json())
  }

  async function handleDelete() {
    if (!confirm(`Delete "${goal?.title}"? This cannot be undone.`)) return
    setDeleting(true)
    await fetch(`/api/goals/${id}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  async function saveOverride(value: number | null) {
    setSavingOverride(true)
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress_override: value }),
    })
    if (res.ok) setGoal(await res.json())
    setSavingOverride(false)
  }

  // --- Milestones ---
  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault()
    if (!milestoneForm.title.trim()) return
    setAddingMilestone(true)
    const res = await fetch(`/api/goals/${id}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(milestoneForm),
    })
    if (res.ok) { setMilestoneForm(EMPTY_MILESTONE); setShowMilestoneForm(false); fetchMilestones() }
    setAddingMilestone(false)
  }

  async function toggleMilestone(m: GoalMilestone) {
    await fetch(`/api/goals/${id}/milestones/${m.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !m.completed }),
    })
    fetchMilestones()
  }

  async function handleEditMilestone(e: React.FormEvent) {
    e.preventDefault()
    if (!editingMilestoneId || !editMilestoneForm.title.trim()) return
    await fetch(`/api/goals/${id}/milestones/${editingMilestoneId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editMilestoneForm),
    })
    setEditingMilestoneId(null)
    fetchMilestones()
  }

  async function deleteMilestone(milestoneId: number) {
    await fetch(`/api/goals/${id}/milestones/${milestoneId}`, { method: 'DELETE' })
    fetchMilestones()
  }

  // --- Journal ---
  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault()
    if (!entryText.trim()) return
    setAddingEntry(true)
    const res = await fetch(`/api/goals/${id}/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: entryText }),
    })
    if (res.ok) { setEntryText(''); fetchEntries() }
    setAddingEntry(false)
  }

  async function handleEditEntry(e: React.FormEvent) {
    e.preventDefault()
    if (!editingEntryId || !editEntryText.trim()) return
    setSavingEntry(true)
    const res = await fetch(`/api/goals/${id}/entries/${editingEntryId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: editEntryText }),
    })
    if (res.ok) { setEditingEntryId(null); fetchEntries() }
    setSavingEntry(false)
  }

  async function deleteEntry(entryId: number) {
    if (!confirm('Delete this journal entry?')) return
    await fetch(`/api/goals/${id}/entries/${entryId}`, { method: 'DELETE' })
    fetchEntries()
  }

  if (!goal) return <p className="text-sm text-gray-400">Loading…</p>

  const today = new Date().toISOString().slice(0, 10)
  const completedCount = milestones.filter(m => m.completed).length
  const totalCount = milestones.length
  const milestonePct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : null
  const displayPct = goal.progress_override !== null && goal.progress_override !== undefined
    ? goal.progress_override
    : milestonePct
  const isManual = goal.progress_override !== null && goal.progress_override !== undefined

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">← Back to Dashboard</Link>
      </div>

      {/* Goal card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm mb-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${STATUS_STYLES[goal.status]}`}>
              {goal.status}
            </span>
            <h1 className="text-2xl font-bold leading-tight">{goal.title}</h1>
            {goal.description && (
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{goal.description}</p>
            )}
            {goal.target_date && (
              <p className={`text-xs mt-1 ${goal.target_date < today && goal.status === 'active' ? 'text-amber-500' : 'text-gray-400'}`}>
                🗓 Target: {goal.target_date}{goal.target_date < today && goal.status === 'active' ? ' — overdue' : ''}
              </p>
            )}
            {(displayPct !== null || isManual) && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    Progress
                    {isManual && <span className="ml-1 text-indigo-400">(manual)</span>}
                  </span>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{displayPct}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${displayPct === 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
                    style={{ width: `${displayPct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {isManual
                    ? `Manually set · ${totalCount > 0 ? `${completedCount}/${totalCount} milestones done` : 'no milestones'}`
                    : `${completedCount} of ${totalCount} milestones complete`}
                </p>
              </div>
            )}

            {/* Manual override control */}
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-3">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium shrink-0">Manual %</span>
              <select
                value={overrideInput ?? ''}
                onChange={e => {
                  const val = e.target.value === '' ? null : Number(e.target.value)
                  setOverrideInput(val)
                  saveOverride(val)
                }}
                disabled={savingOverride}
                className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                <option value="">— use milestones —</option>
                {Array.from({ length: 21 }, (_, i) => i * 5).map(v => (
                  <option key={v} value={v}>{v}%</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 shrink-0 ml-4 flex-wrap justify-end">
            <button
              onClick={() => { setEditing(!editing); setEditForm(goal) }}
              className="text-sm px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
            {goal.status === 'active' && (
              <button
                onClick={() => setStatus('completed')}
                className="text-sm px-3 py-1.5 border border-green-300 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-50 dark:hover:bg-green-950 transition-colors"
              >
                ✓ Complete
              </button>
            )}
            {goal.status !== 'active' && (
              <button
                onClick={() => setStatus('active')}
                className="text-sm px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Reopen
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-sm px-3 py-1.5 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="sm:col-span-2">
              <label className={LABEL}>Title *</label>
              <input required value={editForm.title ?? ''} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className={INPUT} />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL}>Description</label>
              <textarea rows={2} value={editForm.description ?? ''} onChange={e => setEditForm({ ...editForm, description: e.target.value || null })} className={`${INPUT} resize-none`} placeholder="Optional description" />
            </div>
            <div>
              <label className={LABEL}>Target date</label>
              <input type="date" value={editForm.target_date ?? ''} onChange={e => setEditForm({ ...editForm, target_date: e.target.value || null })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Status</label>
              <select value={editForm.status ?? 'active'} onChange={e => setEditForm({ ...editForm, status: e.target.value as GoalStatus })} className={INPUT}>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Milestones */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm mb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Milestones</h2>
            {milestonePct !== null && (
              <p className="text-xs text-gray-400 mt-0.5">{completedCount} of {totalCount} complete</p>
            )}
          </div>
          <button
            onClick={() => setShowMilestoneForm(!showMilestoneForm)}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            {showMilestoneForm ? 'Cancel' : '+ Add Milestone'}
          </button>
        </div>

        {/* Visual timeline */}
        {totalCount > 0 && (
          <div className="mb-5 overflow-x-auto pb-1">
            <div className="flex items-start min-w-max gap-0">
              {milestones.map((m, i) => {
                const isDone = !!m.completed
                const isOverdue = !isDone && !!m.due_date && m.due_date < today
                const isNext = !isDone && milestones.slice(0, i).every(prev => !!prev.completed)
                const isLast = i === milestones.length - 1
                const prevDone = i > 0 && !!milestones[i - 1].completed

                return (
                  <div key={m.id} className="flex items-start">
                    {/* Connector line (left side) */}
                    {i > 0 && (
                      <div className={`h-0.5 w-8 mt-4 shrink-0 ${prevDone ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'}`} />
                    )}
                    {/* Node */}
                    <div className="flex flex-col items-center w-20">
                      <button
                        onClick={() => toggleMilestone(m)}
                        title={isDone ? 'Mark incomplete' : 'Mark complete'}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                          isDone
                            ? 'bg-green-500 border-green-500 text-white shadow-sm shadow-green-200 dark:shadow-green-900'
                            : isOverdue
                            ? 'border-amber-400 text-amber-500 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950'
                            : isNext
                            ? 'border-indigo-400 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950'
                            : 'border-gray-300 dark:border-gray-600 text-gray-400 hover:border-indigo-300'
                        }`}
                      >
                        {isDone ? '✓' : i + 1}
                      </button>
                      <p className={`text-xs mt-1.5 text-center leading-tight max-w-[76px] font-medium ${
                        isDone ? 'text-green-600 dark:text-green-400 line-through' :
                        isOverdue ? 'text-amber-600 dark:text-amber-400' :
                        isNext ? 'text-indigo-600 dark:text-indigo-400' :
                        'text-gray-500 dark:text-gray-400'
                      }`}>
                        {m.title}
                      </p>
                      {m.due_date && (
                        <p className={`text-xs mt-0.5 ${isOverdue ? 'text-amber-500' : 'text-gray-400'}`}>
                          {m.due_date}
                        </p>
                      )}
                      {!m.due_date && !isLast && <p className="text-xs text-transparent mt-0.5">–</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Progress bar */}
        {milestonePct !== null && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
              <div
                className="bg-green-500 h-1.5 rounded-full transition-all"
                style={{ width: `${milestonePct}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 shrink-0 w-8 text-right">{milestonePct}%</span>
          </div>
        )}

        {/* Add milestone form */}
        {showMilestoneForm && (
          <form onSubmit={handleAddMilestone} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 mb-4 space-y-3">
            <div>
              <label className={LABEL}>Title *</label>
              <input
                required
                value={milestoneForm.title}
                onChange={e => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
                placeholder="Milestone title"
                className={INPUT}
                autoFocus
              />
            </div>
            <div>
              <label className={LABEL}>Description</label>
              <input
                value={milestoneForm.description}
                onChange={e => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
                placeholder="Optional details"
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL}>Due date</label>
              <input
                type="date"
                value={milestoneForm.due_date}
                onChange={e => setMilestoneForm({ ...milestoneForm, due_date: e.target.value })}
                className={INPUT}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={addingMilestone || !milestoneForm.title.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {addingMilestone ? 'Adding…' : 'Add Milestone'}
              </button>
            </div>
          </form>
        )}

        {totalCount === 0 && !showMilestoneForm ? (
          <p className="text-sm text-gray-400">No milestones yet.</p>
        ) : (
          <ul className="space-y-2">
            {milestones.map(m => {
              const isDone = !!m.completed
              const isOverdue = !isDone && !!m.due_date && m.due_date < today

              return (
                <li key={m.id} className="group">
                  {editingMilestoneId === m.id ? (
                    <form onSubmit={handleEditMilestone} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 space-y-2">
                      <div>
                        <label className={LABEL}>Title *</label>
                        <input
                          required
                          value={editMilestoneForm.title}
                          onChange={e => setEditMilestoneForm({ ...editMilestoneForm, title: e.target.value })}
                          className={INPUT}
                          autoFocus
                        />
                      </div>
                      <div>
                        <label className={LABEL}>Description</label>
                        <input
                          value={editMilestoneForm.description}
                          onChange={e => setEditMilestoneForm({ ...editMilestoneForm, description: e.target.value })}
                          placeholder="Optional details"
                          className={INPUT}
                        />
                      </div>
                      <div>
                        <label className={LABEL}>Due date</label>
                        <input
                          type="date"
                          value={editMilestoneForm.due_date}
                          onChange={e => setEditMilestoneForm({ ...editMilestoneForm, due_date: e.target.value })}
                          className={INPUT}
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setEditingMilestoneId(null)} className="text-sm text-gray-500 hover:underline">Cancel</button>
                        <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700">Save</button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start gap-3 px-1 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <button
                        onClick={() => toggleMilestone(m)}
                        className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isDone
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400'
                        }`}
                      >
                        {isDone && <span className="text-xs">✓</span>}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${isDone ? 'line-through text-gray-400' : ''}`}>
                          {m.title}
                        </p>
                        {m.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{m.description}</p>
                        )}
                        {m.due_date && (
                          <p className={`text-xs mt-0.5 ${isOverdue ? 'text-amber-500' : 'text-gray-400'}`}>
                            🗓 {m.due_date}{isOverdue ? ' — overdue' : ''}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => {
                            setEditingMilestoneId(m.id)
                            setEditMilestoneForm({ title: m.title, description: m.description ?? '', due_date: m.due_date ?? '' })
                          }}
                          className="text-xs text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400"
                        >
                          Edit
                        </button>
                        <button onClick={() => deleteMilestone(m.id)} className="text-xs text-gray-400 hover:text-red-500">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Journal */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Journal</h2>

        <form onSubmit={handleAddEntry} className="mb-5">
          <textarea
            value={entryText}
            onChange={e => setEntryText(e.target.value)}
            rows={3}
            placeholder="How's it going? What did you do today toward this goal?"
            className={`${INPUT} resize-none mb-2`}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={addingEntry || !entryText.trim()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {addingEntry ? 'Adding…' : 'Add Entry'}
            </button>
          </div>
        </form>

        {entries.length === 0 ? (
          <p className="text-sm text-gray-400">No journal entries yet.</p>
        ) : (
          <ol className="space-y-4">
            {entries.map(entry => (
              <li key={entry.id} className="border-l-2 border-indigo-200 dark:border-indigo-800 pl-4 group">
                {editingEntryId === entry.id ? (
                  <form onSubmit={handleEditEntry} className="space-y-2">
                    <textarea
                      value={editEntryText}
                      onChange={e => setEditEntryText(e.target.value)}
                      rows={3}
                      className={`${INPUT} resize-none`}
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button type="submit" disabled={savingEntry} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50">
                        {savingEntry ? 'Saving…' : 'Save'}
                      </button>
                      <button type="button" onClick={() => setEditingEntryId(null)} className="text-sm text-gray-400 hover:underline">
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{entry.content}</p>
                    <div className="flex gap-3 mt-1 items-center">
                      <time className="text-xs text-gray-400">
                        {new Date(entry.created_at).toLocaleString()}
                      </time>
                      <button
                        onClick={() => { setEditingEntryId(entry.id); setEditEntryText(entry.content) }}
                        className="text-xs text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteEntry(entry.id)}
                        className="text-xs text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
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
