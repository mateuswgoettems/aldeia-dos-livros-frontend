'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { loanSchema, type LoanFormValues } from '../validators/loan'
import {
  CreateLoanDocument,
  LoansDocument,
  CopiesDocument,
  PublicationsDocument,
  UsersPageDocument,
} from '@/gql/__generated__/graphql'

export function LoanForm({ operatorId }: { operatorId: number }) {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanDocument, {
    refetchQueries: [{ query: LoansDocument }],
  })

  const { data: copiesData } = useQuery(CopiesDocument, {
    variables: { filter: { status: 'AVAILABLE' } },
  })
  const { data: pubsData } = useQuery(PublicationsDocument, {
    variables: { pagination: { page: 1, limit: 500 } },
  })
  const { data: usersData } = useQuery(UsersPageDocument, {
    variables: { pagination: { page: 1, limit: 500 } },
  })

  const pubTitleById = Object.fromEntries(
    (pubsData?.publications.items ?? []).map((p) => [p.id, p.title]),
  )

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
      setError('root', { message: err instanceof Error ? err.message : 'Erro ao registrar empréstimo' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-lg">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-brown-900">Exemplar disponível</label>
        <select
          className="border border-brown-200 rounded-lg px-3 py-2 text-sm text-brown-900 bg-white focus:outline-none focus:border-terracotta transition-colors"
          {...register('copyId', { valueAsNumber: true })}
        >
          <option value="">Selecione um exemplar…</option>
          {(copiesData?.copies ?? []).map((copy) => (
            <option key={copy.id} value={copy.id}>
              {copy.code}
              {pubTitleById[copy.publicationId] ? ` — ${pubTitleById[copy.publicationId]}` : ''}
            </option>
          ))}
        </select>
        {errors.copyId && <p className="text-xs text-red-500">{errors.copyId.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-brown-900">Usuário</label>
        <select
          className="border border-brown-200 rounded-lg px-3 py-2 text-sm text-brown-900 bg-white focus:outline-none focus:border-terracotta transition-colors"
          {...register('userId', { valueAsNumber: true })}
        >
          <option value="">Selecione um usuário…</option>
          {(usersData?.users.items ?? [])
            .filter((u) => u.active)
            .map((user) => (
              <option key={user.id} value={user.id}>
                {user.fullName} — {user.email}
              </option>
            ))}
        </select>
        {errors.userId && <p className="text-xs text-red-500">{errors.userId.message}</p>}
      </div>

      <Input
        label="Data de devolução prevista"
        type="date"
        error={errors.expectedReturnDate?.message}
        {...register('expectedReturnDate')}
      />

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>Registrar Empréstimo</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
      </div>
    </form>
  )
}
