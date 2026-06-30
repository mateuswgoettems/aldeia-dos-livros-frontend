'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'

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

interface AddCopyFormProps {
  publicationId: number
}

export function AddCopyForm({ publicationId }: AddCopyFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [createCopy, { loading }] = useMutation(CreateCopyMutation, {
    refetchQueries: ['CopiesByPublication'],
    onError: (err) => setError(err.message),
  })

  const handleAdd = async () => {
    setError(null)
    await createCopy({ variables: { input: { publicationId, status: 'AVAILABLE' } } })
  }

  return (
    <div className="flex items-center gap-3">
      <Button onClick={handleAdd} loading={loading}>
        Add Copy
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
