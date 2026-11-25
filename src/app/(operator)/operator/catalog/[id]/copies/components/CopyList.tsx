'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { UpdateCopyDocument, type CopyStatus } from '@/gql/__generated__/graphql'

interface Copy {
  id: number
  code: string
  status: string
  publicationId: number
  createdAt: unknown
  updatedAt: unknown
}

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  AVAILABLE: 'success',
  BORROWED: 'warning',
  MAINTENANCE: 'warning',
  DAMAGED: 'error',
}

const STATUS_LABEL: Record<string, string> = {
  AVAILABLE: 'Disponível',
  BORROWED: 'Emprestado',
  MAINTENANCE: 'Em manutenção',
  DAMAGED: 'Danificado',
}

// Allowed transitions per status. BORROWED is managed by the loan flow.
const TRANSITIONS: Record<string, { status: CopyStatus; label: string; confirm?: boolean }[]> = {
  AVAILABLE: [
    { status: 'MAINTENANCE', label: 'Em manutenção' },
    { status: 'DAMAGED', label: 'Danificado', confirm: true },
  ],
  DAMAGED: [
    { status: 'AVAILABLE', label: 'Disponível' },
    { status: 'MAINTENANCE', label: 'Em manutenção' },
  ],
  MAINTENANCE: [
    { status: 'AVAILABLE', label: 'Disponível' },
    { status: 'DAMAGED', label: 'Danificado', confirm: true },
  ],
}

export function CopyList({ copies }: { copies: Copy[] }) {
  const [loadingId, setLoadingId] = useState<number | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState<{ copyId: number; status: CopyStatus } | null>(null)

  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const [updateCopy] = useMutation(UpdateCopyDocument)

  const apply = async (copyId: number, status: CopyStatus) => {
    setLoadingId(copyId)
    setPendingConfirm(null)
    setError(null)
    try {
      await updateCopy({ variables: { id: copyId, input: { status } } })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar exemplar')
    } finally {
      setLoadingId(null)
    }
  }

  if (copies.length === 0) {
    return <p className="text-brown-600 py-8 text-center">Nenhum exemplar cadastrado.</p>
  }

  return (
    <>
      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
      <table className="w-full text-sm">
      <thead className="bg-cream-dark border-b border-brown-200">
        <tr>
          <th className="text-left px-4 py-3 font-medium text-brown-900">Código</th>
          <th className="text-left px-4 py-3 font-medium text-brown-900">Status</th>
          <th className="text-left px-4 py-3 font-medium text-brown-900">Adicionado em</th>
          <th className="px-4 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-cream-dark">
        {copies.map((copy) => {
          const transitions = TRANSITIONS[copy.status] ?? []
          const isLoading = loadingId === copy.id
          const confirming = pendingConfirm?.copyId === copy.id

          return (
            <tr key={copy.id} className="hover:bg-cream">
              <td className="px-4 py-3 font-mono text-brown-900">{copy.code}</td>
              <td className="px-4 py-3">
                <Badge variant={STATUS_VARIANT[copy.status] ?? 'default'}>
                  {STATUS_LABEL[copy.status] ?? copy.status}
                </Badge>
              </td>
              <td className="px-4 py-3 text-brown-600">
                {new Date(copy.createdAt as string).toLocaleDateString('pt-BR')}
              </td>
              <td className="px-4 py-3 text-right">
                {isLoading ? (
                  <Loader2 size={16} className="animate-spin text-brown-400 ml-auto" />
                ) : confirming ? (
                  <span className="inline-flex items-center gap-2 text-xs">
                    <span className="text-brown-600">Confirmar?</span>
                    <button
                      onClick={() => apply(copy.id, pendingConfirm.status)}
                      className="text-red-600 font-medium hover:underline"
                    >
                      Sim
                    </button>
                    <button
                      onClick={() => setPendingConfirm(null)}
                      className="text-brown-500 hover:underline"
                    >
                      Não
                    </button>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-3">
                    {transitions.map((t) => (
                      <button
                        key={t.status}
                        onClick={() =>
                          t.confirm
                            ? setPendingConfirm({ copyId: copy.id, status: t.status })
                            : apply(copy.id, t.status)
                        }
                        className="text-terracotta hover:text-terracotta-dark font-medium transition-colors"
                      >
                        {t.label}
                      </button>
                    ))}
                  </span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
    </>
  )
}
