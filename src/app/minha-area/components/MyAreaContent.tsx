import Link from 'next/link'
import {
  BookOpen,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
  BookMarked,
} from 'lucide-react'
import { loanStatus, splitLoans, type MyLoan } from '../lib/loans'

export interface MyAreaUser {
  id: number
  fullName: string
  email: string
  createdAt: unknown
}

interface MyAreaContentProps {
  me: MyAreaUser
  loans: MyLoan[]
}

const STATUS_BADGE = {
  active: { label: 'Ativo', color: 'bg-blue-100 text-blue-800', icon: Clock },
  overdue: { label: 'Atrasado', color: 'bg-red-100 text-red-800', icon: AlertCircle },
  returned: { label: 'Devolvido', color: 'bg-green-100 text-green-800', icon: CheckCircle },
} as const

function formatDate(value: unknown) {
  return new Date(String(value)).toLocaleDateString('pt-BR')
}

function loanTitle(loan: MyLoan) {
  return loan.copy?.publication?.title ?? `Exemplar #${loan.copy?.id ?? loan.id}`
}

function TitleLink({ loan, className }: { loan: MyLoan; className: string }) {
  const publicationId = loan.copy?.publication?.id
  if (!publicationId) return <span className={className}>{loanTitle(loan)}</span>
  return (
    <Link href={`/catalogo/${publicationId}`} className={className}>
      {loanTitle(loan)}
    </Link>
  )
}

export function MyAreaContent({ me, loans }: MyAreaContentProps) {
  const { current, history } = splitLoans(loans)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Profile card */}
      <div className="bg-[#2C1810] rounded-2xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-16 h-16 bg-[#C4522A] rounded-full flex items-center justify-center flex-shrink-0">
          <User size={28} className="text-white" />
        </div>
        <div className="flex-1">
          <h1 className="font-serif text-2xl text-[#FAF7F2] mb-0.5">{me.fullName}</h1>
          <p className="text-[#B87340] font-sans text-sm">{me.email}</p>
          <p className="text-[#7A4419] font-sans text-xs mt-1">
            Membro desde {formatDate(me.createdAt)}
          </p>
          <Link
            href="/minha-area/perfil"
            className="inline-block text-[#D4956A] hover:text-[#FAF7F2] text-xs font-sans font-medium mt-2 transition-colors"
          >
            Ver perfil →
          </Link>
        </div>
        <div className="flex gap-6 sm:gap-8">
          <div className="text-center">
            <div className="font-serif text-2xl font-bold text-[#FAF7F2]">{current.length}</div>
            <div className="text-[#9B5B2A] text-xs font-sans">Ativos</div>
          </div>
          <div className="text-center">
            <div className="font-serif text-2xl font-bold text-[#FAF7F2]">{loans.length}</div>
            <div className="text-[#9B5B2A] text-xs font-sans">Total</div>
          </div>
        </div>
      </div>

      {/* Active loans */}
      <section className="mb-10">
        <h2 className="font-serif text-2xl text-[#2C1810] mb-5 flex items-center gap-2">
          <BookMarked size={22} className="text-[#C4522A]" />
          Empréstimos Ativos
        </h2>

        {current.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#F2EDE3]">
            <BookOpen size={40} className="text-[#D4956A] mx-auto mb-3 opacity-50" />
            <p className="font-serif text-[#7A4419]">Nenhum empréstimo ativo</p>
            <Link href="/catalogo" className="text-[#C4522A] text-sm font-medium hover:underline mt-2 inline-block">
              Explorar o catálogo
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {current.map((loan) => {
              const status = loanStatus(loan)
              const { label, color, icon: Icon } = STATUS_BADGE[status]
              return (
                <div
                  key={loan.id}
                  className={`bg-white rounded-2xl p-5 border flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                    status === 'overdue' ? 'border-red-200' : 'border-[#F2EDE3]'
                  }`}
                >
                  <div className="w-14 h-18 flex-shrink-0">
                    <div className="w-12 h-16 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] rounded-lg flex items-center justify-center">
                      <BookOpen size={20} className="text-[#E8C4A0] opacity-60" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <TitleLink
                      loan={loan}
                      className="font-serif text-[#2C1810] font-semibold hover:text-[#C4522A] transition-colors"
                    />
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#9B5B2A] font-sans">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        Retirada: {formatDate(loan.loanDateTime)}
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          status === 'overdue' ? 'text-red-700 font-semibold' : ''
                        }`}
                      >
                        <Clock size={11} />
                        Devolução: {formatDate(loan.expectedReturnDate)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-sans font-semibold px-3 py-1 rounded-full ${color}`}
                  >
                    <Icon size={12} />
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* History */}
      <section>
        <h2 className="font-serif text-2xl text-[#2C1810] mb-5 flex items-center gap-2">
          <CheckCircle size={22} className="text-[#6B7B5E]" />
          Histórico de Devoluções
        </h2>

        {history.length === 0 ? (
          <p className="text-[#9B5B2A] font-sans text-sm">Nenhuma devolução registrada.</p>
        ) : (
          <div className="bg-white rounded-2xl border border-[#F2EDE3] divide-y divide-[#F2EDE3] overflow-hidden">
            {history.map((loan) => (
              <div key={loan.id} className="flex items-center gap-4 p-4 hover:bg-[#FFFDF9] transition-colors">
                <div className="w-10 h-12 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen size={16} className="text-[#E8C4A0] opacity-50" />
                </div>
                <div className="flex-1 min-w-0">
                  <TitleLink
                    loan={loan}
                    className="font-sans font-medium text-[#2C1810] hover:text-[#C4522A] transition-colors text-sm line-clamp-1"
                  />
                </div>
                <div className="text-right text-xs font-sans">
                  <div className="text-[#9B5B2A]">
                    {formatDate(loan.loanDateTime)} → {formatDate(loan.expectedReturnDate)}
                  </div>
                  <div className="text-green-700 font-medium mt-0.5">
                    Devolvido em {formatDate(loan.returnDate)}
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-sans font-semibold px-2 py-1 rounded-full bg-green-100 text-green-800">
                  <CheckCircle size={11} />
                  Devolvido
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
