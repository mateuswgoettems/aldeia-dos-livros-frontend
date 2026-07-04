'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation } from '@apollo/client'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { Copy, Check, X, Loader2 } from 'lucide-react'
import {
  SetUserActiveDocument,
  RemoveUserDocument,
  UpdateUserDocument,
  UsersPageQuery,
} from '@/gql/__generated__/graphql'
import { generatePassword } from '@/lib/auth/generate-password'

type UserRow = UsersPageQuery['users']['items'][number]

type PendingConfirm = { type: 'delete' | 'reset'; userId: number }

const ROLE_BADGE: Record<string, string> = {
  STUDENT: 'bg-blue-100 text-blue-800',
  PROFESSOR: 'bg-purple-100 text-purple-800',
  STAFF: 'bg-amber-100 text-amber-800',
}

interface ResetInfo {
  userName: string
  password: string
}

export function UsersTable({ users }: { users: UserRow[] }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [resetInfo, setResetInfo] = useState<ResetInfo | null>(null)
  const [copied, setCopied] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null)
  const [loadingUserId, setLoadingUserId] = useState<number | null>(null)

  const [setUserActive] = useMutation(SetUserActiveDocument)
  const [removeUser] = useMutation(RemoveUserDocument)
  const [updateUser] = useMutation(UpdateUserDocument)

  const handleToggleActive = async (user: UserRow) => {
    setError(null)
    setLoadingUserId(user.id)
    try {
      await setUserActive({ variables: { id: user.id, active: !user.active } })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operação falhou')
    } finally {
      setLoadingUserId(null)
    }
  }

  const confirmDelete = async (user: UserRow) => {
    setError(null)
    setPendingConfirm(null)
    setLoadingUserId(user.id)
    try {
      await removeUser({ variables: { id: user.id } })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operação falhou')
    } finally {
      setLoadingUserId(null)
    }
  }

  const confirmReset = async (user: UserRow) => {
    setError(null)
    setResetInfo(null)
    setPendingConfirm(null)
    setLoadingUserId(user.id)
    const password = generatePassword()
    try {
      await updateUser({
        variables: {
          id: user.id,
          input: { password, mustChangePassword: true },
        },
      })
      setResetInfo({ userName: user.fullName, password })
      setCopied(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operação falhou')
    } finally {
      setLoadingUserId(null)
    }
  }

  const handleCopyPassword = async () => {
    if (!resetInfo) return
    await navigator.clipboard.writeText(resetInfo.password)
    setCopied(true)
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
      {resetInfo && (
        <div
          role="status"
          className="mb-3 flex flex-wrap items-center gap-3 text-sm text-brown-900 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3"
        >
          <span>
            Nova senha provisória para <strong>{resetInfo.userName}</strong>:{' '}
            <code className="font-mono bg-white border border-amber-200 rounded px-2 py-0.5">
              {resetInfo.password}
            </code>
          </span>
          <button
            onClick={handleCopyPassword}
            className="flex items-center gap-1 text-terracotta hover:text-terracotta-dark font-medium transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <span className="text-xs text-brown-600">
            Exibido apenas uma vez — o usuário deve definir uma nova senha no próximo login.
          </span>
          <button
            onClick={() => setResetInfo(null)}
            aria-label="Fechar"
            className="ml-auto text-brown-600 hover:text-brown-900"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div className="bg-white rounded-xl border border-brown-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream-dark border-b border-brown-200">
            <tr>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Nome</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Matrícula</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">E-mail</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Perfil</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Status</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Criado em</th>
              <th className="text-left px-4 py-3 text-brown-600 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown-100">
            {users.map((user) => {
              const isLoading = loadingUserId === user.id
              const isPending = pendingConfirm?.userId === user.id

              return (
                <tr key={user.id} className="hover:bg-cream transition-colors">
                  <td className="px-4 py-3 text-brown-900 font-medium">{user.fullName}</td>
                  <td className="px-4 py-3 text-brown-700">{user.matricula}</td>
                  <td className="px-4 py-3 text-brown-700">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex text-xs font-semibold px-2 py-1 rounded-full ${ROLE_BADGE[user.role] ?? 'bg-gray-100 text-gray-800'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex text-xs font-semibold px-2 py-1 rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-brown-600">
                    {format(new Date(user.createdAt as string), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-3">
                    {isLoading ? (
                      <Loader2 size={16} className="animate-spin text-terracotta" />
                    ) : isPending ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-brown-600">
                          {pendingConfirm.type === 'delete' ? 'Excluir?' : 'Redefinir senha?'}
                        </span>
                        <button
                          onClick={() => pendingConfirm.type === 'delete' ? confirmDelete(user) : confirmReset(user)}
                          className="text-red-600 hover:text-red-800 font-semibold transition-colors"
                        >
                          Sim
                        </button>
                        <button
                          onClick={() => setPendingConfirm(null)}
                          className="text-brown-600 hover:text-brown-900 font-medium transition-colors"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/operator/users/${user.id}/edit`}
                          className="text-terracotta hover:text-terracotta-dark font-medium transition-colors"
                        >
                          Editar
                        </Link>
                        <button
                          onClick={() => setPendingConfirm({ type: 'reset', userId: user.id })}
                          className="text-brown-600 hover:text-brown-900 font-medium transition-colors"
                        >
                          Redefinir senha
                        </button>
                        <button
                          onClick={() => handleToggleActive(user)}
                          className="text-terracotta hover:text-terracotta-dark font-medium transition-colors"
                        >
                          {user.active ? 'Revogar' : 'Reativar'}
                        </button>
                        <button
                          onClick={() => setPendingConfirm({ type: 'delete', userId: user.id })}
                          className="text-red-600 hover:text-red-800 font-medium transition-colors"
                        >
                          Excluir
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
