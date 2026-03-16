interface Props {
  value: number | null
  onChange?: (v: number) => void
  size?: 'sm' | 'md'
}

export default function StarRating({ value, onChange, size = 'md' }: Props) {
  const sz = size === 'sm' ? 'text-sm' : 'text-lg'
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star === value ? 0 : star)}
          disabled={!onChange}
          className={`${sz} leading-none transition-opacity ${
            onChange ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
          } ${!onChange && !value ? 'opacity-30' : ''}`}
          title={onChange ? `Rate ${star}` : undefined}
        >
          {star <= (value ?? 0) ? '★' : '☆'}
        </button>
      ))}
    </div>
  )
}
