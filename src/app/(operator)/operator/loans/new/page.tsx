'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const UsersQuery = graphql(`
  query UsersForLoan {
    users {
      items {
        id
        fullName
        email
      }
    }
  }
`)

const AvailableCopiesQuery = graphql(`
  query AvailableCopies {
    copies(status: AVAILABLE) {
      id
      publicationId
    }
  }
`)

const CreateLoanMutation = graphql(`
  mutation NewLoan($input: CreateLoanInput!) {
    createLoan(input: $input) {
      id
      copyId
      userId
      operatorId
      loanDateTime
      expectedReturnDate
    }
  }
`)

export default function NewLoanPage() {
  const router = useRouter()
  const [userId, setUserId] = useState('')
  const [copyId, setCopyId] = useState('')
  const [expectedReturnDate, setExpectedReturnDate] = useState('')
  const [error, setError] = useState('')

  const { data: usersData } = useQuery(UsersQuery)
  const { data: copiesData } = useQuery(AvailableCopiesQuery)
  const users = usersData?.users?.items ?? []
  const copies = copiesData?.copies ?? []

  const [createLoan, { loading }] = useMutation(CreateLoanMutation, {
    refetchQueries: ['LoansPage'],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!userId || !copyId || !expectedReturnDate) {
      setError('All fields are required.')
      return
    }
    try {
      await createLoan({
        variables: {
          input: {
            userId: parseInt(userId, 10),
            copyId: parseInt(copyId, 10),
            operatorId: 0,
            expectedReturnDate: new Date(expectedReturnDate).toISOString(),
          },
        },
      })
      router.push('/operator/loans')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create loan.')
    }
  }

  return (
    <div>
      <Link href="/operator/loans" className="text-sm text-indigo-600 hover:underline">
        ← Back to loans
      </Link>
      <h1 className="mt-1 text-2xl font-bold text-gray-900 mb-6">New loan</h1>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
          <select
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">Select user…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Copy</label>
          <select
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={copyId}
            onChange={(e) => setCopyId(e.target.value)}
          >
            <option value="">Select available copy…</option>
            {copies.map((c) => (
              <option key={c.id} value={c.id}>Copy #{c.id} (Publication #{c.publicationId})</option>
            ))}
          </select>
        </div>

        <Input
          label="Expected return date"
          type="date"
          value={expectedReturnDate}
          onChange={(e) => setExpectedReturnDate(e.target.value)}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" loading={loading}>
          Create loan
        </Button>
      </form>
    </div>
  )
}
