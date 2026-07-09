'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, MapPin, Phone, Mail, Clock } from 'lucide-react'

export default function Footer() {
  const pathname = usePathname()

  if (pathname?.startsWith('/operator')) {
    return null
  }

  return (
    <footer className="bg-brown-900 text-brown-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-terracotta rounded-lg flex items-center justify-center">
                <BookOpen size={20} className="text-white" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-serif text-cream text-base font-semibold">Aldeia dos Livros</span>
              </div>
            </div>
            <p className="text-sm text-brown-400 leading-relaxed">
              Um espaço de cultura, conhecimento e acolhimento para leitores de todas as idades.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-serif text-cream font-semibold mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: '/', label: 'Início' },
                { href: '/catalogo', label: 'Catálogo de Livros' },
                { href: '/minha-area', label: 'Minha Área' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-cream transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Horários */}
          <div>
            <h4 className="font-serif text-cream font-semibold mb-4">Horários</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-terracotta shrink-0" />
                <span>Seg – Sex: 8h às 20h</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-terracotta shrink-0" />
                <span>Sábado: 9h às 17h</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-terracotta shrink-0" />
                <span>Domingo: Fechado</span>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-serif text-cream font-semibold mb-4">Contato</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 text-terracotta shrink-0" />
                <span>Rua das Letras, 42<br />Centro — São Paulo, SP</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-terracotta shrink-0" />
                <span>(11) 3456-7890</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-terracotta shrink-0" />
                <span>contato@aldeiadoslivros.com.br</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-brown-800 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-brown-600">
          <p>© 2026 Aldeia dos Livros. Todos os direitos reservados.</p>
          <p>Feito com amor pela leitura ♥</p>
        </div>
      </div>
    </footer>
  )
}
