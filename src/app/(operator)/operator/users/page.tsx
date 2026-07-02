import { getApolloClient } from '@/lib/apollo/client'
import { UsersPageDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { format } from 'date-fns'

const PAGE_SIZE = 20

const ROLE_BADGE: Record<string, string> = {
  STUDENT: 'bg-blue-100 text-blue-800',
  PROFESSOR: 'bg-purple-100 text-purple-800',
  STAFF: 'bg-amber-100 text-amber-800',
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  const client = await getApolloClient()
  const { data } = await client.query({
    query: UsersPageDocument,
    variables: { pagination: { page, limit: PAGE_SIZE } },
  })

  const { items: users = [], total = 0, totalPages = 1 } = data?.users ?? {}

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Users</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} registered</p>
        </div>
        <Link
          href="/operator/users/new"
          className="flex items-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          New User
        </Link>
      </div>

      {users.length === 0 ? (
        <p className="text-[#7A4419] text-sm">No users registered yet.</p>
      ) : (
        <div className="bg-white rounded-xl border border-[#E8D5C4] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#FDF0EA] border-b border-[#E8D5C4]">
              <tr>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Full Name</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Matrícula</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Email</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Role</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Status</th>
                <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E4D8]">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#FDF8F5] transition-colors">
                  <td className="px-4 py-3 text-[#2C1810] font-medium">{user.fullName}</td>
                  <td className="px-4 py-3 text-[#5C3317]">{user.matricula}</td>
                  <td className="px-4 py-3 text-[#5C3317]">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex text-xs font-semibold px-2 py-1 rounded-full ${ROLE_BADGE[user.role] ?? 'bg-gray-100 text-gray-800'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex text-xs font-semibold px-2 py-1 rounded-full ${
                        user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#7A4419]">
                    {format(new Date(user.createdAt as string), 'dd/MM/yyyy')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center gap-3 mt-4 text-sm">
          {page > 1 && (
            <Link href={`/operator/users?page=${page - 1}`} className="text-[#C4522A] hover:text-[#9E3F1F] font-medium">
              ← Previous
            </Link>
          )}
          <span className="text-[#7A4419]">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/operator/users?page=${page + 1}`} className="text-[#C4522A] hover:text-[#9E3F1F] font-medium">
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
