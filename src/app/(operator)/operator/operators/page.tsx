import { getApolloClient } from '@/lib/apollo/client'
import { OperatorsDocument, OperatorsQuery } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { format } from 'date-fns'

type Operator = OperatorsQuery['operators'][number]

export default async function OperatorsPage() {
  const client = await getApolloClient()
  const { data } = await client.query({ query: OperatorsDocument })
  const operators: Operator[] = data?.operators ?? []

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Operators</h1>
          <p className="text-[#7A4419] text-sm mt-1">{operators.length} registered</p>
        </div>
        <Link
          href="/operator/operators/new"
          className="flex items-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          New Operator
        </Link>
      </div>

      {operators.length === 0 ? (
        <p className="text-[#7A4419] text-sm">No operators registered yet.</p>
      ) : (
        <div className="bg-white rounded-xl border border-[#E8D5C4] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#FDF0EA] border-b border-[#E8D5C4]">
              <tr>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Full Name</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Username</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Email</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Created</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E4D8]">
              {operators.map((op) => (
                <tr key={op.id} className="hover:bg-[#FDF8F5] transition-colors">
                  <td className="px-4 py-3 text-[#2C1810] font-medium">{op.fullName}</td>
                  <td className="px-4 py-3 text-[#5C3317]">{op.username}</td>
                  <td className="px-4 py-3 text-[#5C3317]">{op.email}</td>
                  <td className="px-4 py-3 text-[#7A4419]">
                    {format(new Date(op.createdAt as string), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/operator/operators/${op.id}/edit`}
                      className="text-[#C4522A] hover:text-[#9E3F1F] font-medium transition-colors"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
