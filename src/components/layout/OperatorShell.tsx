'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Contact, FileText, LogOut, Users } from 'lucide-react'
import { clsx } from 'clsx'

const NAV_ITEMS = [
  { href: '/operator/catalog', label: 'Catalog', icon: BookOpen },
  { href: '/operator/loans', label: 'Loans', icon: FileText },
  { href: '/operator/users', label: 'Users', icon: Contact },
  { href: '/operator/operators', label: 'Operators', icon: Users },
]

function handleLogout() {
  fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
    window.location.href = '/login'
  })
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      <aside className="w-56 bg-[#2C1810] flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-[#3D2314]">
          <span className="font-serif text-[#FAF7F2] text-lg">
            Aldeia dos Livros
          </span>
          <p className="text-[#7A4419] text-xs mt-0.5">Operator Panel</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                pathname.startsWith(href)
                  ? 'bg-[#C4522A] text-white'
                  : 'text-[#B87340] hover:bg-[#3D2314] hover:text-[#FAF7F2]'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-[#3D2314]">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#B87340] hover:bg-[#3D2314] hover:text-[#FAF7F2] transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
