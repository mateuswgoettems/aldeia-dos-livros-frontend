'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import {
  SetUserActiveDocument,
  RemoveUserDocument,
  UsersPageQuery,
} from '@/gql/__generated__/graphql'

type UserRow = UsersPageQuery['users']['items'][number]

const ROLE_BADGE: Record<string, string> = {
  STUDENT: 'bg-blue-100 text-blue-800',
  PROFESSOR: 'bg-purple-100 text-purple-800',
  STAFF: 'bg-amber-100 text-amber-800',
}

export function UsersTable({ users }: { users: UserRow[] }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const [setUserActive] = useMutation(SetUserActiveDocument)
  const [removeUser] = useMutation(RemoveUserDocument)

  const handleToggleActive = async (user: UserRow) => {
    setError(null)
    try {
      await setUserActive({ variables: { id: user.id, active: !user.active } })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed')
    }
  }

  const handleDelete = async (user: UserRow) => {
    setError(null)
    if (!confirm(`Delete user "${user.fullName}"? This cannot be undone.`)) return
    try {
      await removeUser({ variables: { id: user.id } })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed')
    }
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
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
              <th className="text-left px-4 py-3 text-[#7A4419] font-medium">Actions</th>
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
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleActive(user)}
                      className="text-[#C4522A] hover:text-[#9E3F1F] font-medium transition-colors"
                    >
                      {user.active ? 'Revoke' : 'Reactivate'}
                    </button>
                    <button
                      onClick={() => handleDelete(user)}
                      className="text-red-600 hover:text-red-800 font-medium transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
