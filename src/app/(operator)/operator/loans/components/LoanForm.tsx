'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
import { loanSchema, type LoanFormValues } from '../validators/loan'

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

interface User {
  id: number
  fullName: string
  email: string
}

interface Copy {
  id: number
  publicationId: number
}

interface LoanFormProps {
  users: User[]
  availableCopies: Copy[]
  operatorId: number
}

export function LoanForm({ users, availableCopies, operatorId }: LoanFormProps) {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanMutation, {
    refetchQueries: ['LoansPage'],
  })

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
  })

  const onSubmit = async (values: LoanFormValues) => {
    try {
      await createLoan({
        variables: {
          input: {
            userId: values.userId,
            copyId: values.copyId,
            operatorId,
            expectedReturnDate: new Date(values.expectedReturnDate).toISOString(),
          },
        },
      })
      router.push('/operator/loans')
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'Failed to create loan' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <div className="flex flex-col gap-1">
        <label htmlFor="userId" className="text-sm font-medium text-[#2C1810]">User</label>
        <select
          id="userId"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('userId', { valueAsNumber: true })}
        >
          <option value="">Select user…</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>
          ))}
        </select>
        {errors.userId && <p className="text-xs text-red-500">{errors.userId.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="copyId" className="text-sm font-medium text-[#2C1810]">Available Copy</label>
        <select
          id="copyId"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('copyId', { valueAsNumber: true })}
        >
          <option value="">Select copy…</option>
          {availableCopies.map((c) => (
            <option key={c.id} value={c.id}>Copy #{c.id} (Publication #{c.publicationId})</option>
          ))}
        </select>
        {errors.copyId && <p className="text-xs text-red-500">{errors.copyId.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="expectedReturnDate" className="text-sm font-medium text-[#2C1810]">Expected Return Date</label>
        <input
          id="expectedReturnDate"
          type="date"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('expectedReturnDate')}
        />
        {errors.expectedReturnDate && (
          <p className="text-xs text-red-500">{errors.expectedReturnDate.message}</p>
        )}
      </div>

      {errors.root && <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>Create Loan</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
