'use client'

import { useMutation } from '@apollo/client'
import { Button } from '@/components/ui/Button'
import { CreateCopyDocument, CopiesDocument } from '@/gql/__generated__/graphql'
import { useState } from 'react'

export function AddCopyForm({ publicationId }: { publicationId: number }) {
  const [error, setError] = useState<string | null>(null)
  const [createCopy, { loading }] = useMutation(CreateCopyDocument, {
    refetchQueries: [{ query: CopiesDocument, variables: { filter: { publicationId } } }],
    onError: (err) => setError(err.message),
  })

  const handleAdd = () => {
    setError(null)
    createCopy({ variables: { input: { publicationId, status: 'AVAILABLE' } } })
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={handleAdd} loading={loading}>
        Add Copy
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
