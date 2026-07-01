'use client'

import { useMutation } from '@apollo/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { UpdateCopyDocument, CopiesDocument } from '@/gql/__generated__/graphql'

interface Copy {
  id: number
  code: string
  status: string
  publicationId: number
  createdAt: unknown
  updatedAt: unknown
}

interface CopyListProps {
  copies: Copy[]
  publicationId: number
}

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  AVAILABLE: 'success',
  BORROWED: 'warning',
  MAINTENANCE: 'error',
  DAMAGED: 'error',
}

export function CopyList({ copies, publicationId }: CopyListProps) {
  const [updateCopy] = useMutation(UpdateCopyDocument)

  if (copies.length === 0) {
    return <p className="text-[#7A4419] py-8 text-center">No copies registered yet.</p>
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
        <tr>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Code</th>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Added</th>
          <th className="px-4 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-[#F2EDE3]">
        {copies.map((copy) => (
          <tr key={copy.id} className="hover:bg-[#FAF7F2]">
            <td className="px-4 py-3 font-mono text-[#2C1810]">{copy.code}</td>
            <td className="px-4 py-3">
              <Badge variant={STATUS_VARIANT[copy.status] ?? 'default'}>
                {copy.status}
              </Badge>
            </td>
            <td className="px-4 py-3 text-[#7A4419]">
              {new Date(copy.createdAt as string).toLocaleDateString('en-US')}
            </td>
            <td className="px-4 py-3 text-right">
              {copy.status === 'AVAILABLE' && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    updateCopy({
                      variables: { id: copy.id, input: { status: 'DAMAGED' } },
                      refetchQueries: [{ query: CopiesDocument, variables: { filter: { publicationId } } }],
                    })
                  }
                >
                  Mark Damaged
                </Button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
