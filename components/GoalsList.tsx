'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Goal, GoalStatus } from '@/lib/types'

const STATUS_CYCLE: Record<GoalStatus, GoalStatus> = {
  active: 'completed',
  completed: 'abandoned',
  abandoned: 'active',
}

const STATUS_STYLES: Record<GoalStatus, string> = {
  active: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400',
  completed: 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400',
  abandoned: 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
}

const STATUS_ICONS: Record<GoalStatus, string> = {
  active: '○',
  completed: '✓',
  abandoned: '—',
}

const INPUT = 'w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const EMPTY = { title: '', description: '', target_date: '' }

export default function GoalsList() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<Partial<Goal>>({})

  async function fetchGoals() {
    const res = await fetch('/api/goals')
    setGoals(await res.json())
  }

  useEffect(() => { fetchGoals() }, [])

  async function addGoal(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setForm(EMPTY)
    setShowForm(false)
    fetchGoals()
    setSaving(false)
  }

  async function updateGoal(id: number, changes: Partial<Goal>) {
    await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    })
    fetchGoals()
  }

  async function deleteGoal(id: number) {
    if (!confirm('Delete this goal?')) return
    await fetch(`/api/goals/${id}`, { method: 'DELETE' })
    fetchGoals()
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editingId) return
    await updateGoal(editingId, editForm)
    setEditingId(null)
  }

  const active = goals.filter(g => g.status === 'active')
  const done = goals.filter(g => g.status !== 'active')

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold">Goals</h2>
          {active.length > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">{active.length} active</p>
          )}
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          {showForm ? 'Cancel' : '+ Add Goal'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addGoal} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 mb-4 space-y-3">
          <input
            required
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            className={INPUT}
            placeholder="Goal title"
          />
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={2}
            placeholder="Description (optional)"
            className={`${INPUT} resize-none`}
          />
          <div className="flex gap-3">
            <input
              type="date"
              value={form.target_date}
              onChange={e => setForm({ ...form, target_date: e.target.value })}
              className={`flex-1 ${INPUT}`}
            />
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 shrink-0"
            >
              {saving ? 'Saving…' : 'Add'}
            </button>
          </div>
        </form>
      )}

      {goals.length === 0 ? (
        <p className="text-sm text-gray-400">No goals yet. Add one to start tracking.</p>
      ) : (
        <div className="space-y-2">
          {active.map(goal => (
            <GoalRow
              key={goal.id}
              goal={goal}
              editingId={editingId}
              editForm={editForm}
              setEditForm={setEditForm}
              onCycle={() => updateGoal(goal.id, { status: STATUS_CYCLE[goal.status] })}
              onEdit={() => { setEditingId(goal.id); setEditForm(goal) }}
              onCancelEdit={() => setEditingId(null)}
              onSaveEdit={saveEdit}
              onDelete={() => deleteGoal(goal.id)}
              INPUT={INPUT}
            />
          ))}

          {done.length > 0 && (
            <>
              <p className="text-xs text-gray-400 dark:text-gray-600 pt-3 pb-1">Completed / Abandoned</p>
              {done.map(goal => (
                <GoalRow
                  key={goal.id}
                  goal={goal}
                  editingId={editingId}
                  editForm={editForm}
                  setEditForm={setEditForm}
                  onCycle={() => updateGoal(goal.id, { status: STATUS_CYCLE[goal.status] })}
                  onEdit={() => { setEditingId(goal.id); setEditForm(goal) }}
                  onCancelEdit={() => setEditingId(null)}
                  onSaveEdit={saveEdit}
                  onDelete={() => deleteGoal(goal.id)}
                  INPUT={INPUT}
                />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

interface GoalRowProps {
  goal: Goal
  editingId: number | null
  editForm: Partial<Goal>
  setEditForm: (f: Partial<Goal>) => void
  onCycle: () => void
  onEdit: () => void
  onCancelEdit: () => void
  onSaveEdit: (e: React.FormEvent) => void
  onDelete: () => void
  INPUT: string
}

function GoalRow({ goal, editingId, editForm, setEditForm, onCycle, onEdit, onCancelEdit, onSaveEdit, onDelete, INPUT }: GoalRowProps) {
  const isEditing = editingId === goal.id

  if (isEditing) {
    return (
      <form onSubmit={onSaveEdit} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-3">
        <input
          required
          value={editForm.title ?? ''}
          onChange={e => setEditForm({ ...editForm, title: e.target.value })}
          className={INPUT}
        />
        <textarea
          value={editForm.description ?? ''}
          onChange={e => setEditForm({ ...editForm, description: e.target.value })}
          rows={2}
          className={`${INPUT} resize-none`}
          placeholder="Description (optional)"
        />
        <div className="flex gap-3">
          <input
            type="date"
            value={editForm.target_date ?? ''}
            onChange={e => setEditForm({ ...editForm, target_date: e.target.value || null })}
            className={`flex-1 ${INPUT}`}
          />
          <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 shrink-0">Save</button>
          <button type="button" onClick={onCancelEdit} className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-2">Cancel</button>
        </div>
      </form>
    )
  }

  return (
    <div className={`flex items-start gap-3 group p-3 rounded-xl border border-gray-100 dark:border-gray-800 ${goal.status !== 'active' ? 'opacity-60' : ''}`}>
      <button
        onClick={onCycle}
        title={`Status: ${goal.status} — click to cycle`}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${STATUS_STYLES[goal.status]}`}
      >
        {STATUS_ICONS[goal.status]}
      </button>
      <div className="flex-1 min-w-0">
        <Link
          href={`/dashboard/goals/${goal.id}`}
          className={`text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors ${goal.status === 'abandoned' ? 'line-through text-gray-400' : ''}`}
        >
          {goal.title}
        </Link>
        {goal.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{goal.description}</p>
        )}
        {goal.target_date && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">🗓 {goal.target_date}</p>
        )}
      </div>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button onClick={onEdit} className="text-xs text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">Edit</button>
        <button onClick={onDelete} className="text-xs text-gray-400 hover:text-red-500">Delete</button>
      </div>
    </div>
  )
}
