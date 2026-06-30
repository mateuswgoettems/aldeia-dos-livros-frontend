'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
type CopyStatus = 'AVAILABLE' | 'BORROWED' | 'MAINTENANCE'

const UpdateCopyMutation = graphql(`
  mutation UpdateCopyStatus($id: Int!, $input: UpdateCopyInput!) {
    updateCopy(id: $id, input: $input) {
      id
      publicationId
      status
      updatedAt
    }
  }
`)

const RemoveCopyMutation = graphql(`
  mutation RemoveCopyFromList($id: Int!) {
    removeCopy(id: $id)
  }
`)

interface Copy {
  id: number
  publicationId: number
  status: CopyStatus
  createdAt: unknown
  updatedAt: unknown
}

interface CopyListProps {
  copies: Copy[]
  publicationId: number
}

const STATUS_LABELS: Record<CopyStatus, string> = {
  AVAILABLE: 'Available',
  BORROWED: 'Borrowed',
  MAINTENANCE: 'Maintenance',
}

const STATUS_BADGE: Record<CopyStatus, string> = {
  AVAILABLE: 'bg-green-50 text-green-700 border border-green-200',
  BORROWED: 'bg-amber-50 text-amber-700 border border-amber-200',
  MAINTENANCE: 'bg-red-50 text-red-600 border border-red-200',
}

export function CopyList({ copies, publicationId }: CopyListProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editStatus, setEditStatus] = useState<CopyStatus>('AVAILABLE')

  const [updateCopy, { loading: updating }] = useMutation(UpdateCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
    onCompleted: () => setEditingId(null),
  })

  const [removeCopy] = useMutation(RemoveCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
  })

  const handleSave = async (id: number) => {
    await updateCopy({ variables: { id, input: { publicationId, status: editStatus } } })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this copy?')) return
    await removeCopy({ variables: { id } })
  }

  return (
    <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-[#2C1810]">#</th>
            <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
            <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Added</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F2EDE3]">
          {copies.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-10 text-center text-[#7A4419]">
                No copies yet. Add one above.
              </td>
            </tr>
          )}
          {copies.map((copy) => (
            <tr key={copy.id} className="hover:bg-[#FAF7F2] transition-colors">
              <td className="px-4 py-3 text-[#2C1810]">{copy.id}</td>
              <td className="px-4 py-3">
                {editingId === copy.id ? (
                  <select
                    aria-label="Status"
                    className="rounded-lg border border-[#E8C4A0] px-2 py-1 text-sm text-[#2C1810] focus:outline-none"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as CopyStatus)}
                  >
                    {(Object.keys(STATUS_LABELS) as CopyStatus[]).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                ) : (
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[copy.status] ?? ''}`}>
                    {STATUS_LABELS[copy.status] ?? copy.status}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-[#7A4419]">
                {new Date(copy.createdAt as string).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                {editingId === copy.id ? (
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
                    <Button loading={updating} onClick={() => handleSave(copy.id)}>Save</Button>
                  </div>
                ) : (
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => { setEditingId(copy.id); setEditStatus(copy.status) }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => handleDelete(copy.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
