'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Contact, FileText, LogOut, Users, Menu, X } from 'lucide-react'
import { clsx } from 'clsx'
import { useState } from 'react'
import { site } from '@/lib/site'

const NAV_ITEMS = [
  { href: '/operator/catalog', label: 'Catálogo', icon: BookOpen },
  { href: '/operator/loans', label: 'Empréstimos', icon: FileText },
  { href: '/operator/users', label: 'Usuários', icon: Contact },
  { href: '/operator/operators', label: 'Operadores', icon: Users },
]

function handleLogout() {
  fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
    window.location.href = '/login'
  })
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Close the mobile sidebar on navigation, adjusting state during render
  // (the React-endorsed alternative to setState inside an effect).
  const [lastPathname, setLastPathname] = useState(pathname)
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setSidebarOpen(false)
  }

  const sidebar = (
    <aside className="w-56 bg-brown-900 flex flex-col h-full">
      <div className="px-6 py-5 border-b border-brown-800 flex items-center justify-between">
        <div>
          <span className="font-serif text-cream text-lg">{site.name}</span>
          <p className="text-brown-600 text-xs mt-0.5">Painel do Operador</p>
        </div>
        <button
          className="md:hidden text-brown-400 hover:text-cream transition-colors"
          onClick={() => setSidebarOpen(false)}
        >
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
              pathname.startsWith(href)
                ? 'bg-terracotta text-white'
                : 'text-brown-400 hover:bg-brown-800 hover:text-cream'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-brown-800">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-brown-400 hover:bg-brown-800 hover:text-cream transition-colors"
        >
          <LogOut size={16} />
          Sair
        </button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile slide-in sidebar */}
      <div
        className={clsx(
          'fixed inset-y-0 left-0 z-30 transition-transform duration-200 md:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebar}
      </div>

      {/* Desktop static sidebar */}
      <div className="hidden md:flex shrink-0">{sidebar}</div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-brown-200 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-brown-600 hover:text-brown-900 transition-colors"
          >
            <Menu size={22} />
          </button>
          <span className="font-serif text-brown-900 text-base">Painel do Operador</span>
        </div>

        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
