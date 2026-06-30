'use client'

import { use, useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'

const CopiesQuery = graphql(`
  query CopiesByPublication($publicationId: Int) {
    copies(publicationId: $publicationId) {
      id
      publicationId
      status
      createdAt
      updatedAt
    }
  }
`)

const CreateCopyMutation = graphql(`
  mutation CreateCopyForPublication($input: CreateCopyInput!) {
    createCopy(input: $input) {
      id
      publicationId
      status
      createdAt
    }
  }
`)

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
  mutation RemoveCopyFromPublication($id: Int!) {
    removeCopy(id: $id)
  }
`)

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Available',
  BORROWED: 'Borrowed',
  MAINTENANCE: 'Maintenance',
}

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-800',
  BORROWED: 'bg-yellow-100 text-yellow-800',
  MAINTENANCE: 'bg-red-100 text-red-800',
}

export default function CopiesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const publicationId = parseInt(id, 10)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editStatus, setEditStatus] = useState<string>('')

  const { data, loading } = useQuery(CopiesQuery, { variables: { publicationId } })
  const copies = data?.copies ?? []

  const [createCopy, { loading: creating }] = useMutation(CreateCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
  })

  const [updateCopy, { loading: updating }] = useMutation(UpdateCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
    onCompleted: () => setEditingId(null),
  })

  const [removeCopy] = useMutation(RemoveCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
  })

  const handleCreate = async () => {
    await createCopy({ variables: { input: { publicationId, status: 'AVAILABLE' } } })
  }

  const handleSaveEdit = async (copyId: number) => {
    await updateCopy({ variables: { id: copyId, input: { publicationId, status: editStatus as never } } })
  }

  const handleDelete = async (copyId: number) => {
    if (!confirm('Remove this copy?')) return
    await removeCopy({ variables: { id: copyId } })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href={`/operator/catalog/${id}`} className="text-sm text-indigo-600 hover:underline">
            ← Back to publication
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Copies</h1>
        </div>
        <Button onClick={handleCreate} loading={creating}>
          Add copy
        </Button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Added</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {copies.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-400">
                    No copies yet. Add one above.
                  </td>
                </tr>
              )}
              {copies.map((copy) => (
                <tr key={copy.id}>
                  <td className="px-4 py-3 text-sm text-gray-900">{copy.id}</td>
                  <td className="px-4 py-3 text-sm">
                    {editingId === copy.id ? (
                      <select
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        {Object.keys(STATUS_LABELS).map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[copy.status] ?? ''}`}>
                        {STATUS_LABELS[copy.status] ?? copy.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(copy.createdAt as string).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {editingId === copy.id ? (
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
                        <Button loading={updating} onClick={() => handleSaveEdit(copy.id)}>Save</Button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => { setEditingId(copy.id); setEditStatus(copy.status) }}>
                          Edit
                        </Button>
                        <Button variant="ghost" onClick={() => handleDelete(copy.id)} className="text-red-600">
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
      )}
    </div>
  )
}
