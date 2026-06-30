'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
import { returnSchema, type ReturnFormValues } from '../validators/return'

const CreateReturnMutation = graphql(`
  mutation ReturnLoan($input: CreateReturnInput!) {
    createReturn(input: $input) {
      id
      loanId
      returnDate
    }
  }
`)

interface ReturnFormProps {
  loanId: number
  operatorId: number
}

export function ReturnForm({ loanId, operatorId }: ReturnFormProps) {
  const router = useRouter()
  const [createReturn] = useMutation(CreateReturnMutation, {
    refetchQueries: ['LoansPage'],
  })

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReturnFormValues>({
    resolver: zodResolver(returnSchema),
    defaultValues: {
      loanId,
      operatorId,
      returnDate: new Date().toISOString().slice(0, 10),
    },
  })

  const onSubmit = async (values: ReturnFormValues) => {
    try {
      await createReturn({
        variables: {
          input: {
            loanId: values.loanId,
            operatorId: values.operatorId,
            returnDate: new Date(values.returnDate).toISOString(),
          },
        },
      })
      router.push('/operator/loans')
      router.refresh()
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'Failed to register return' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-xs">
      <div className="flex flex-col gap-1">
        <label htmlFor="returnDate" className="text-sm font-medium text-[#2C1810]">Return Date</label>
        <input
          id="returnDate"
          type="date"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('returnDate')}
        />
        {errors.returnDate && <p className="text-xs text-red-500">{errors.returnDate.message}</p>}
      </div>

      {errors.root && <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>}

      <Button type="submit" loading={isSubmitting}>Confirm Return</Button>
    </form>
  )
}
