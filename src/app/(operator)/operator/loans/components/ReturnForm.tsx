'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Button } from '@/components/ui/Button'
import { returnSchema, type ReturnFormValues } from '../validators/return'
import { CreateReturnDocument } from '@/gql/__generated__/graphql'

interface ReturnFormProps {
  loanId: number
  operatorId: number
}

export function ReturnForm({ loanId, operatorId }: ReturnFormProps) {
  const router = useRouter()
  const [createReturn] = useMutation(CreateReturnDocument)

  const { handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ReturnFormValues>({
    resolver: zodResolver(returnSchema),
    defaultValues: { loanId, operatorId },
  })

  const onSubmit = async (values: ReturnFormValues) => {
    try {
      await createReturn({
        variables: { input: { loanId: values.loanId, operatorId: values.operatorId } },
      })
      router.push('/operator/loans')
      router.refresh()
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'Erro ao registrar devolução' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}
      <Button type="submit" loading={isSubmitting}>Confirmar devolução</Button>
    </form>
  )
}
