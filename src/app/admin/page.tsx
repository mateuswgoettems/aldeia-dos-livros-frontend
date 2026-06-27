import Link from 'next/link'
import {
  BookOpen, Users, AlertCircle, CheckCircle, TrendingUp,
  Plus, Search, BarChart3, Clock
} from 'lucide-react'
import { books, loans } from '@/data/mockData'

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-BR')
}

export default function AdminPage() {
  const totalBooks = books.length
  const totalAvailable = books.reduce((a, b) => a + b.availableCopies, 0)
  const totalLoaned = books.reduce((a, b) => a + (b.totalCopies - b.availableCopies), 0)
  const overdueLoans = loans.filter((l) => l.status === 'overdue')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-4xl text-[#2C1810]">Painel Admin</h1>
          <p className="text-[#7A4419] font-sans mt-1">Visão geral da biblioteca</p>
        </div>
        <button className="inline-flex items-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white font-sans font-medium px-4 py-2.5 rounded-xl transition-colors text-sm">
          <Plus size={16} />
          Novo Livro
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BookOpen, label: 'Títulos no Acervo', value: totalBooks, color: 'text-[#C4522A]', bg: 'bg-[#FFF5F0]', border: 'border-[#FFCAB8]' },
          { icon: CheckCircle, label: 'Disponíveis', value: totalAvailable, color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
          { icon: TrendingUp, label: 'Emprestados', value: totalLoaned, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
          { icon: AlertCircle, label: 'Atrasados', value: overdueLoans.length, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
        ].map((kpi, i) => (
          <div key={i} className={`${kpi.bg} border ${kpi.border} rounded-2xl p-5`}>
            <kpi.icon size={22} className={`${kpi.color} mb-3`} />
            <div className={`font-serif text-3xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className="text-xs text-[#7A4419] font-sans mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Book management */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#F2EDE3] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F2EDE3]">
              <h2 className="font-serif text-lg text-[#2C1810]">Acervo</h2>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B5B2A]" />
                <input
                  type="text"
                  placeholder="Buscar..."
                  className="pl-8 pr-3 py-1.5 border border-[#E8C4A0] rounded-lg text-xs font-sans text-[#2C1810] placeholder-[#B87340] focus:outline-none focus:border-[#C4522A]"
                />
              </div>
            </div>
            <div className="divide-y divide-[#F2EDE3]">
              {books.map((book) => (
                <div key={book.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#FFFDF9] transition-colors">
                  <div className="w-9 h-12 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] rounded flex items-center justify-center flex-shrink-0">
                    <BookOpen size={14} className="text-[#E8C4A0] opacity-50" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-medium text-[#2C1810] text-sm line-clamp-1">{book.title}</p>
                    <p className="text-xs text-[#9B5B2A] font-sans">{book.author} · {book.year}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-sans font-semibold px-2 py-0.5 rounded-full ${
                      book.availableCopies > 0
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {book.availableCopies}/{book.totalCopies}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-xs text-[#C4522A] hover:underline font-sans">Editar</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-[#F2EDE3] text-center">
              <Link href="/catalogo" className="text-[#C4522A] text-xs font-medium hover:underline font-sans">
                Ver catálogo completo →
              </Link>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Overdue */}
          <div className="bg-white rounded-2xl border border-[#F2EDE3] overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-[#F2EDE3]">
              <AlertCircle size={16} className="text-red-600" />
              <h2 className="font-serif text-lg text-[#2C1810]">Atrasos</h2>
            </div>
            {overdueLoans.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <CheckCircle size={28} className="text-green-500 mx-auto mb-2" />
                <p className="text-sm text-[#7A4419] font-sans">Nenhum atraso</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F2EDE3]">
                {overdueLoans.map((loan) => (
                  <div key={loan.id} className="px-5 py-3.5">
                    <p className="font-sans font-medium text-[#2C1810] text-sm line-clamp-1">{loan.bookTitle}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-red-600 font-sans">
                      <Clock size={11} />
                      Prazo: {formatDate(loan.dueDate)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick stats */}
          <div className="bg-[#2C1810] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={16} className="text-[#D4956A]" />
              <h2 className="font-serif text-base text-[#FAF7F2]">Resumo do Mês</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Empréstimos realizados', value: '32' },
                { label: 'Devoluções', value: '28' },
                { label: 'Novos leitores', value: '7' },
                { label: 'Livros mais retirados', value: 'Grande Sertão' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="text-xs text-[#9B5B2A] font-sans">{item.label}</span>
                  <span className="text-xs font-semibold text-[#D4956A] font-sans">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-[#F2EDE3] p-5">
            <h2 className="font-serif text-lg text-[#2C1810] mb-4">Ações Rápidas</h2>
            <div className="space-y-2">
              {[
                { label: 'Cadastrar novo livro', icon: BookOpen },
                { label: 'Registrar empréstimo', icon: TrendingUp },
                { label: 'Gerenciar leitores', icon: Users },
              ].map((action, i) => (
                <button
                  key={i}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-[#E8C4A0] text-[#5C3317] hover:bg-[#F2EDE3] hover:border-[#D4956A] transition-all text-sm font-sans font-medium"
                >
                  <action.icon size={16} className="text-[#C4522A]" />
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
