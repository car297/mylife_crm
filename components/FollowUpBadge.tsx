interface Props {
  date: string | null
}

export default function FollowUpBadge({ date }: Props) {
  if (!date) return <span className="text-gray-400 text-sm">—</span>

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const followUp = new Date(date + 'T00:00:00')
  const diffDays = Math.ceil((followUp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-red-600 font-medium">
        🔴 Overdue ({date})
      </span>
    )
  }
  if (diffDays <= 7) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-yellow-600 font-medium">
        🟡 Due soon ({date})
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm text-green-600 font-medium">
      🟢 {date}
    </span>
  )
}
