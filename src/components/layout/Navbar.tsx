'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookOpen, User, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { site } from '@/lib/site'

const navLinks = [
  { href: '/', label: 'Início' },
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/minha-area', label: 'Minha Área' },
]

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1]
}

function getEntityType(): string | null {
  const token = getCookie('access_token')
  if (!token) return null
  return decodeJwtPayload(token)?.entityType ?? null
}

// The cookie only changes on login/logout; route changes re-render and re-read
// the snapshot, and logout notifies explicitly for same-route cases.
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  // Server snapshot is null so SSR and the first client render match.
  const entityType = useSyncExternalStore(subscribe, getEntityType, () => null)

  const isLoggedIn = entityType !== null
  const visibleNavLinks = navLinks.filter(
    (link) => link.href !== '/minha-area' || entityType !== 'operator',
  )
  const areaLink =
    entityType === 'operator'
      ? { href: '/operator', label: 'Dashboard' }
      : { href: '/minha-area', label: 'Minha Área' }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    listeners.forEach((l) => l())
    router.push('/')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 bg-brown-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-terracotta rounded-lg flex items-center justify-center group-hover:bg-terracotta-light transition-colors">
              <BookOpen size={20} className="text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-cream text-base font-semibold tracking-wide">{site.shortName}</span>
              <span className="font-serif text-brown-300 text-xs font-normal tracking-widest uppercase">Livros</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {visibleNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-md text-sm font-sans font-medium transition-all duration-200 ${
                  pathname === link.href
                    ? 'bg-terracotta text-white'
                    : 'text-brown-200 hover:text-white hover:bg-brown-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <Link
                  href={areaLink.href}
                  className="flex items-center gap-2 text-brown-200 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-brown-800"
                >
                  {entityType === 'operator' ? <LayoutDashboard size={16} /> : <User size={16} />}
                  {areaLink.label}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-brown-800 hover:bg-brown-700 text-brown-200 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <User size={16} />
                Entrar
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-brown-200 hover:text-white p-1"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-brown-800 border-t border-brown-700">
          <nav className="flex flex-col px-4 py-3 gap-1">
            {visibleNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'bg-terracotta text-white'
                    : 'text-brown-200 hover:text-white hover:bg-brown-700'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isLoggedIn ? (
              <>
                <Link
                  href={areaLink.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-md text-sm font-medium text-brown-200 hover:text-white hover:bg-brown-700 transition-colors flex items-center gap-2"
                >
                  {entityType === 'operator' ? <LayoutDashboard size={16} /> : <User size={16} />}
                  {areaLink.label}
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); handleLogout() }}
                  className="px-4 py-3 rounded-md text-sm font-medium text-brown-200 hover:text-white hover:bg-brown-700 transition-colors flex items-center gap-2 text-left"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-md text-sm font-medium text-brown-200 hover:text-white hover:bg-brown-700 transition-colors"
              >
                Entrar
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
