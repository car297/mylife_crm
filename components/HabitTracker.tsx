'use client'

import { useState, useEffect } from 'react'
import { HabitWithStatus } from '@/lib/types'

export default function HabitTracker({ today }: { today: string }) {
  const [habits, setHabits] = useState<HabitWithStatus[]>([])
  const [showForm, setShowForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmoji, setNewEmoji] = useState('')
  const [adding, setAdding] = useState(false)

  async function fetchHabits() {
    const res = await fetch(`/api/habits?date=${today}`)
    setHabits(await res.json())
  }

  useEffect(() => { fetchHabits() }, [today])

  async function toggleHabit(id: number, completed: boolean) {
    await fetch(`/api/habits/${id}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, completed: !completed }),
    })
    fetchHabits()
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault()
    setAdding(true)
    await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim(), emoji: newEmoji.trim() || null }),
    })
    setNewName('')
    setNewEmoji('')
    setShowForm(false)
    fetchHabits()
    setAdding(false)
  }

  async function deleteHabit(id: number) {
    if (!confirm('Delete this habit and all its history?')) return
    await fetch(`/api/habits/${id}`, { method: 'DELETE' })
    fetchHabits()
  }

  const doneCount = habits.filter(h => h.completed).length

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold">Habits</h2>
          {habits.length > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {doneCount}/{habits.length} done today
            </p>
          )}
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          {showForm ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addHabit} className="flex gap-2 mb-4">
          <input
            value={newEmoji}
            onChange={e => setNewEmoji(e.target.value)}
            className="w-12 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 text-center text-sm bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="🔥"
            maxLength={2}
          />
          <input
            required
            value={newName}
            onChange={e => setNewName(e.target.value)}
            className="flex-1 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Habit name"
          />
          <button
            type="submit"
            disabled={adding}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 shrink-0"
          >
            Add
          </button>
        </form>
      )}

      {habits.length === 0 ? (
        <p className="text-sm text-gray-400">No habits yet. Add one to start tracking.</p>
      ) : (
        <ul className="space-y-2">
          {habits.map(habit => (
            <li key={habit.id} className="flex items-center gap-3 group">
              <button
                onClick={() => toggleHabit(habit.id, habit.completed)}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                  habit.completed
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400'
                }`}
              >
                {habit.completed && <span className="text-xs leading-none">✓</span>}
              </button>
              <span className="text-base leading-none">{habit.emoji ?? '•'}</span>
              <span className={`text-sm flex-1 ${habit.completed ? 'line-through text-gray-400' : ''}`}>
                {habit.name}
              </span>
              {/* Last 7 days dots */}
              <div className="flex gap-0.5 shrink-0" title="Last 7 days">
                {habit.last7.map((done, i) => (
                  <span
                    key={i}
                    className={`w-2 h-2 rounded-full ${done ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => deleteHabit(habit.id)}
                className="text-gray-300 dark:text-gray-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-lg leading-none shrink-0"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
