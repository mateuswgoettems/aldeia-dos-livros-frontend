import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument, LoansDocument, CopiesDocument, OverdueLoansDocument } from '@/gql/__generated__/graphql'
import { BookOpen, FileText, AlertTriangle, CheckCircle } from 'lucide-react'

export default async function OperatorDashboard() {
  const client = await getApolloClient()

  const [publicationsRes, loansRes, copiesRes, overdueRes] = await Promise.allSettled([
    client.query({ query: PublicationsDocument }),
    client.query({ query: LoansDocument }),
    client.query({ query: CopiesDocument }),
    client.query({ query: OverdueLoansDocument }),
  ])

  const totalPublications = publicationsRes.status === 'fulfilled'
    ? (publicationsRes.value.data?.publications?.total ?? 0)
    : 0
  const activeLoans = loansRes.status === 'fulfilled'
    ? (loansRes.value.data?.loans?.total ?? 0)
    : 0
  const availableCopies = copiesRes.status === 'fulfilled'
    ? (copiesRes.value.data?.copies?.filter((c: { status: string }) => c.status === 'AVAILABLE').length ?? 0)
    : 0
  const overdueLoans = overdueRes.status === 'fulfilled'
    ? (overdueRes.value.data?.overdueLoans?.length ?? 0)
    : 0

  const stats = [
    { label: 'Publicações', value: totalPublications, icon: BookOpen, color: 'text-[#C4522A]', bg: 'bg-[#FDF0EA]' },
    { label: 'Empréstimos Ativos', value: activeLoans, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Exemplares Disponíveis', value: availableCopies, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Empréstimos em Atraso', value: overdueLoans, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  ]

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-2">Dashboard</h1>
      <p className="text-[#7A4419] mb-8">Visão geral das operações da biblioteca</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-[#E8D5C4] p-6 flex items-center gap-4">
            <div className={`${bg} p-3 rounded-lg`}>
              <Icon size={24} className={color} />
            </div>
            <div>
              <p className="text-sm text-[#7A4419] font-medium">{label}</p>
              <p className="text-2xl font-bold text-[#2C1810]">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
