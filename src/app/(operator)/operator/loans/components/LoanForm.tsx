'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { loanSchema, type LoanFormValues } from '../validators/loan'
import { CreateLoanDocument, LoansDocument } from '@/gql/__generated__/graphql'

export function LoanForm({ operatorId }: { operatorId: number }) {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanDocument, {
    refetchQueries: [{ query: LoansDocument }],
  })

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
      <Input
        label="Copy ID"
        type="number"
        error={errors.copyId?.message}
        {...register('copyId', { valueAsNumber: true })}
      />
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
