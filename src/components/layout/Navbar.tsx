'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookOpen, User, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { decodeJwtPayload } from '@/lib/auth/jwt'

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

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [entityType, setEntityType] = useState<string | null>(null)

  useEffect(() => {
    const current = getEntityType()
    if (current !== entityType) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEntityType(current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const isLoggedIn = entityType !== null
  const areaLink =
    entityType === 'operator'
      ? { href: '/operator', label: 'Dashboard' }
      : { href: '/minha-area', label: 'Minha Área' }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setEntityType(null)
    router.push('/')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 bg-[#2C1810] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-[#C4522A] rounded-lg flex items-center justify-center group-hover:bg-[#E07A52] transition-colors">
              <BookOpen size={20} className="text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-[#FAF7F2] text-base font-semibold tracking-wide">Aldeia dos</span>
              <span className="font-serif text-[#D4956A] text-xs font-normal tracking-widest uppercase">Livros</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-md text-sm font-sans font-medium transition-all duration-200 ${
                  pathname === link.href
                    ? 'bg-[#C4522A] text-white'
                    : 'text-[#E8C4A0] hover:text-white hover:bg-[#3D2314]'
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
                  className="flex items-center gap-2 text-[#E8C4A0] hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-[#3D2314]"
                >
                  {entityType === 'operator' ? <LayoutDashboard size={16} /> : <User size={16} />}
                  {areaLink.label}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-[#3D2314] hover:bg-[#5C3317] text-[#E8C4A0] hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <User size={16} />
                Entrar
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-[#E8C4A0] hover:text-white p-1"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#3D2314] border-t border-[#5C3317]">
          <nav className="flex flex-col px-4 py-3 gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'bg-[#C4522A] text-white'
                    : 'text-[#E8C4A0] hover:text-white hover:bg-[#5C3317]'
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
                  className="px-4 py-3 rounded-md text-sm font-medium text-[#E8C4A0] hover:text-white hover:bg-[#5C3317] transition-colors flex items-center gap-2"
                >
                  {entityType === 'operator' ? <LayoutDashboard size={16} /> : <User size={16} />}
                  {areaLink.label}
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); handleLogout() }}
                  className="px-4 py-3 rounded-md text-sm font-medium text-[#E8C4A0] hover:text-white hover:bg-[#5C3317] transition-colors flex items-center gap-2 text-left"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-md text-sm font-medium text-[#E8C4A0] hover:text-white hover:bg-[#5C3317] transition-colors"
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
