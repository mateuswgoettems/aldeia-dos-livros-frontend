'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { loanSchema, type LoanFormValues } from '../validators/loan'
import { CreateLoanDocument, LoansDocument, AvailableCopiesDocument } from '@/gql/__generated__/graphql'

export function LoanForm({ operatorId }: { operatorId: number }) {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanDocument, {
    refetchQueries: [{ query: LoansDocument }],
  })
  const { data: copiesData } = useQuery(AvailableCopiesDocument)

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: { operatorId },
  })

  const onSubmit = async (values: LoanFormValues) => {
    try {
      const result = await createLoan({
        variables: {
          input: {
            operatorId: values.operatorId,
            copyId: values.copyId,
            userId: values.userId,
            expectedReturnDate: values.expectedReturnDate,
          },
        },
      })
      router.push(`/operator/loans/${result.data?.createLoan.id}`)
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'An error occurred' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-[#2C1810]">Copy</label>
        <select
          className="border border-[#E8C4A0] rounded px-3 py-2 text-sm text-[#2C1810] bg-white font-mono"
          {...register('copyId', { valueAsNumber: true })}
        >
          <option value="">Select a copy…</option>
          {copiesData?.copies.map((copy) => (
            <option key={copy.id} value={copy.id}>
              {copy.code}
            </option>
          ))}
        </select>
        {errors.copyId && <p className="text-xs text-red-500">{errors.copyId.message}</p>}
      </div>
      <Input
        label="User ID"
        type="number"
        error={errors.userId?.message}
        {...register('userId', { valueAsNumber: true })}
      />
      <Input
        label="Expected Return Date"
        type="date"
        error={errors.expectedReturnDate?.message}
        {...register('expectedReturnDate')}
      />

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>Register Loan</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
