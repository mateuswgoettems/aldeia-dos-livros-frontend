'use client'

import { useMutation } from '@apollo/client'
import { Button } from '@/components/ui/Button'
import { CreateCopyDocument } from '@/gql/__generated__/graphql'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

export function AddCopyForm({ publicationId }: { publicationId: number }) {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [createCopy, { loading }] = useMutation(CreateCopyDocument)

  const handleAdd = async () => {
    setError(null)
    try {
      await createCopy({ variables: { input: { publicationId, status: 'AVAILABLE' } } })
      startTransition(() => router.refresh())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar exemplar')
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={handleAdd} loading={loading || isPending}>
        Add Copy
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
