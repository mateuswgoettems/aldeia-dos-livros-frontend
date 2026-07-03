import Link from 'next/link'
import { BookOpen, MapPin, Phone, Mail, Clock } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#2C1810] text-[#E8C4A0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-[#C4522A] rounded-lg flex items-center justify-center">
                <BookOpen size={20} className="text-white" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-serif text-[#FAF7F2] text-base font-semibold">Aldeia dos Livros</span>
              </div>
            </div>
            <p className="text-sm text-[#B87340] leading-relaxed">
              Um espaço de cultura, conhecimento e acolhimento para leitores de todas as idades.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-serif text-[#FAF7F2] font-semibold mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: '/', label: 'Início' },
                { href: '/catalogo', label: 'Catálogo de Livros' },
                { href: '/minha-area', label: 'Minha Área' },
                { href: '/operator', label: 'Painel do Operador' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#FAF7F2] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Horários */}
          <div>
            <h4 className="font-serif text-[#FAF7F2] font-semibold mb-4">Horários</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-[#C4522A] shrink-0" />
                <span>Seg – Sex: 8h às 20h</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-[#C4522A] shrink-0" />
                <span>Sábado: 9h às 17h</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock size={14} className="mt-0.5 text-[#C4522A] shrink-0" />
                <span>Domingo: Fechado</span>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-serif text-[#FAF7F2] font-semibold mb-4">Contato</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 text-[#C4522A] shrink-0" />
                <span>Rua das Letras, 42<br />Centro — São Paulo, SP</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-[#C4522A] shrink-0" />
                <span>(11) 3456-7890</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-[#C4522A] shrink-0" />
                <span>contato@aldeiadoslivros.com.br</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#3D2314] flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#7A4419]">
          <p>© 2026 Aldeia dos Livros. Todos os direitos reservados.</p>
          <p>Feito com amor pela leitura ♥</p>
        </div>
      </div>
    </footer>
  )
}
