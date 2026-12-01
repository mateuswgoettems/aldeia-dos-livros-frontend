import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument, LoansDocument, LibraryStatsDocument, OverdueLoansDocument } from '@/gql/__generated__/graphql'
import { BookOpen, FileText, AlertTriangle, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default async function OperatorDashboard() {
  const client = await getApolloClient()

  const [publicationsRes, loansRes, statsRes, overdueRes] = await Promise.allSettled([
    client.query({ query: PublicationsDocument }),
    client.query({ query: LoansDocument, variables: { filter: { status: 'ACTIVE' } } }),
    client.query({ query: LibraryStatsDocument }),
    client.query({ query: OverdueLoansDocument }),
  ])

  const totalPublications = publicationsRes.status === 'fulfilled'
    ? (publicationsRes.value.data?.publications?.total ?? 0)
    : 0
  const activeLoans = loansRes.status === 'fulfilled'
    ? (loansRes.value.data?.loans?.total ?? 0)
    : 0
  // Counted by the API: this used to read every copy row and filter here.
  const availableCopies = statsRes.status === 'fulfilled'
    ? (statsRes.value.data?.libraryStats?.availableCopies ?? 0)
    : 0
  const overdueLoans = overdueRes.status === 'fulfilled'
    ? (overdueRes.value.data?.overdueLoans?.length ?? 0)
    : 0

  const stats = [
    { label: 'Publicações', value: totalPublications, icon: BookOpen, color: 'text-terracotta', bg: 'bg-cream-dark', href: '/operator/catalog' },
    { label: 'Empréstimos Ativos', value: activeLoans, icon: FileText, color: 'text-brown-600', bg: 'bg-brown-100', href: '/operator/loans?filter=active' },
    { label: 'Exemplares Disponíveis', value: availableCopies, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', href: '/operator/catalog' },
    { label: 'Empréstimos em Atraso', value: overdueLoans, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50', href: '/operator/loans?filter=overdue' },
  ]

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-2">Dashboard</h1>
      <p className="text-brown-600 mb-8">Visão geral das operações da biblioteca</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(({ label, value, icon: Icon, color, bg, href }) => (
          <Link
            key={label}
            href={href}
            className="bg-white rounded-xl border border-brown-200 p-6 flex items-center gap-4 hover:border-brown-300 hover:shadow-sm transition-all"
          >
            <div className={`${bg} p-3 rounded-lg`}>
              <Icon size={24} className={color} />
            </div>
            <div>
              <p className="text-sm text-brown-600 font-medium">{label}</p>
              <p className="text-2xl font-bold text-brown-900">{value}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
