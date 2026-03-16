'use client'

import { useState, useEffect } from 'react'
import { MoodLog } from '@/lib/types'

const MOODS = [
  { value: 1, emoji: '😞', label: 'Rough' },
  { value: 2, emoji: '😕', label: 'Meh' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]

const BAR_COLORS = ['', '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e']

export default function MoodLogger({ today }: { today: string }) {
  const [history, setHistory] = useState<MoodLog[]>([])
  const [todayEntry, setTodayEntry] = useState<MoodLog | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)

  async function fetchMood() {
    const res = await fetch('/api/mood?days=14')
    const data: MoodLog[] = await res.json()
    setHistory(data)
    const entry = data.find(e => e.date === today) ?? null
    setTodayEntry(entry)
    if (entry) { setSelected(entry.mood); setNote(entry.note ?? '') }
  }

  useEffect(() => { fetchMood() }, [today])

  async function saveMood(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    await fetch('/api/mood', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mood: selected, note: note.trim() || null, date: today }),
    })
    setEditing(false)
    fetchMood()
    setSaving(false)
  }

  // Build 14-day array oldest → newest
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today + 'T00:00:00')
    d.setDate(d.getDate() - (13 - i))
    const dateStr = d.toISOString().split('T')[0]
    const entry = history.find(e => e.date === dateStr)
    return { date: dateStr, mood: entry?.mood ?? null }
  })

  const showForm = !todayEntry || editing

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Mood</h2>

      {todayEntry && !editing ? (
        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl">{MOODS[todayEntry.mood - 1].emoji}</span>
          <div className="flex-1">
            <p className="text-sm font-medium">{MOODS[todayEntry.mood - 1].label}</p>
            {todayEntry.note && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{todayEntry.note}</p>
            )}
          </div>
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
          >
            Edit
          </button>
        </div>
      ) : null}

      {showForm && (
        <form onSubmit={saveMood} className="mb-5">
          <div className="flex gap-2 mb-3">
            {MOODS.map(m => (
              <button
                key={m.value}
                type="button"
                onClick={() => setSelected(m.value)}
                className={`flex-1 flex flex-col items-center py-2 rounded-lg border-2 transition-colors ${
                  selected === m.value
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950'
                    : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300'
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{m.label}</span>
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={2}
            placeholder="Any notes? (optional)"
            className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-2"
          />
          <div className="flex gap-2 justify-end">
            {editing && (
              <button
                type="button"
                onClick={() => { setEditing(false); setSelected(todayEntry?.mood ?? null); setNote(todayEntry?.note ?? '') }}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-3 py-1.5"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!selected || saving}
              className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Log mood'}
            </button>
          </div>
        </form>
      )}

      {/* 14-day bar chart */}
      <div>
        <p className="text-xs text-gray-400 dark:text-gray-600 mb-2">Last 14 days</p>
        <div className="flex items-end gap-1 h-10">
          {last14.map(({ date, mood }) => (
            <div
              key={date}
              title={`${date}: ${mood ? MOODS[mood - 1].label : 'No entry'}`}
              className="flex-1 rounded-sm min-h-[2px]"
              style={{
                height: mood ? `${(mood / 5) * 40}px` : '2px',
                backgroundColor: mood ? BAR_COLORS[mood] : '#e5e7eb',
              }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-400 dark:text-gray-600">
          <span>14d ago</span>
          <span>Today</span>
        </div>
      </div>
    </div>
  )
}
