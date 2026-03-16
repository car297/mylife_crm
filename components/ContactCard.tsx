import { Contact } from '@/lib/types'
import FollowUpBadge from './FollowUpBadge'

const RELATIONSHIP_COLORS: Record<string, string> = {
  friend: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400',
  work: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400',
  family: 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400',
  other: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400',
}

interface Props {
  contact: Contact
}

export default function ContactCard({ contact }: Props) {
  const colorClass = RELATIONSHIP_COLORS[contact.relationship] ?? RELATIONSHIP_COLORS.other
  const tags = contact.tags ? contact.tags.split(',').map(t => t.trim()).filter(Boolean) : []

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all cursor-pointer">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-gray-100">{contact.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorClass}`}>
              {contact.relationship}
            </span>
          </div>
          {contact.company && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{contact.company}</p>
          )}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.map(tag => (
                <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>
        <div className="shrink-0 text-right">
          <FollowUpBadge date={contact.follow_up_date} />
        </div>
      </div>
    </div>
  )
}
