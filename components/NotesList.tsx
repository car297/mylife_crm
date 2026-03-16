import { Note } from '@/lib/types'

interface Props {
  notes: Note[]
}

export default function NotesList({ notes }: Props) {
  if (notes.length === 0) {
    return <p className="text-gray-400 text-sm">No notes yet. Add one above.</p>
  }

  return (
    <ol className="space-y-4">
      {notes.map(note => (
        <li key={note.id} className="border-l-2 border-indigo-200 dark:border-indigo-800 pl-4">
          <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{note.content}</p>
          <time className="text-xs text-gray-400 mt-1 block">
            {new Date(note.created_at).toLocaleString()}
          </time>
        </li>
      ))}
    </ol>
  )
}
