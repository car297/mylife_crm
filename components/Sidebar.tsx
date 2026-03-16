'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from './ThemeProvider'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
  { label: 'Contacts', href: '/crm', icon: '👥' },
  { label: 'Reading', href: '/books', icon: '📚' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { dark, toggle } = useTheme()

  return (
    <aside className="w-52 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col py-6 px-4 shrink-0">
      <div className="mb-8">
        <span className="text-lg font-bold text-indigo-600">MyLife</span>
      </div>
      <nav className="space-y-1">
        {navItems.map(item => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto space-y-3 px-3">
        <button
          onClick={toggle}
          className="w-full flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          aria-label="Toggle dark mode"
        >
          <span>{dark ? '☀️' : '🌙'}</span>
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
        <p className="text-xs text-gray-400 dark:text-gray-600">MyLife v1.0</p>
      </div>
    </aside>
  )
}
