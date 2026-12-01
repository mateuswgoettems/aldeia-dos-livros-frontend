'use client'

import { useState } from 'react'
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

export function LoanForm() {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanDocument, {
    refetchQueries: [{ query: LoansDocument }],
  })

  const [bookSearch, setBookSearch] = useState('')
  const [selectedPublicationId, setSelectedPublicationId] = useState<number | null>(null)
  const [showBookDropdown, setShowBookDropdown] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const [showUserDropdown, setShowUserDropdown] = useState(false)

  const { data: pubsData, loading: pubsLoading } = useQuery(PublicationsDocument, {
    variables: { filter: { title: bookSearch, onlyWithAvailableCopy: true } },
    skip: bookSearch.trim().length < 2,
    fetchPolicy: 'network-only',
  })
  const { data: copiesData } = useQuery(CopiesDocument, {
    variables: { filter: { publicationId: selectedPublicationId ?? 0, status: 'AVAILABLE' } },
    skip: selectedPublicationId === null,
    fetchPolicy: 'network-only',
  })
  const { data: usersData, loading: usersLoading } = useQuery(UsersPageDocument, {
    variables: { filter: { search: userSearch, active: true }, pagination: { page: 1, limit: 20 } },
    skip: userSearch.trim().length < 2,
  })

  const matches = pubsData?.publications.items ?? []
  const userMatches = usersData?.users.items ?? []
  const availableCopies = copiesData?.copies ?? []

  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
  })

  const onSubmit = async (values: LoanFormValues) => {
    try {
      const result = await createLoan({
        variables: {
          input: {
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
        <label className="text-sm font-medium text-brown-900">Livro</label>
        <input
          type="text"
          placeholder="Buscar livro por título..."
          value={bookSearch}
          onChange={(e) => {
            setBookSearch(e.target.value)
            setShowBookDropdown(true)
            setSelectedPublicationId(null)
            setValue('copyId', undefined as never)
          }}
          onFocus={() => setShowBookDropdown(true)}
          className="w-full rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 focus:outline-none focus:border-terracotta"
        />
        {showBookDropdown && bookSearch.trim().length >= 2 && selectedPublicationId === null && (
          <div className="border border-brown-200 rounded-lg shadow-md max-h-48 overflow-y-auto">
            {matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPublicationId(p.id)
                  setShowBookDropdown(false)
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-cream"
              >
                {p.title}
              </button>
            ))}
            {!pubsLoading && matches.length === 0 && (
              <p className="px-3 py-2 text-sm text-brown-400">Nenhum livro encontrado</p>
            )}
          </div>
        )}

        {selectedPublicationId !== null && (
          <select
            className="border border-brown-200 rounded-lg px-3 py-2 text-sm text-brown-900 bg-white focus:outline-none focus:border-terracotta transition-colors"
            {...register('copyId', { valueAsNumber: true })}
          >
            <option value="">Selecione um exemplar…</option>
            {availableCopies.map((copy) => (
              <option key={copy.id} value={copy.id}>{copy.code}</option>
            ))}
          </select>
        )}
        {errors.copyId && <p className="text-xs text-red-500">{errors.copyId.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="user-search" className="text-sm font-medium text-brown-900">Usuário</label>
        <input
          id="user-search"
          type="text"
          placeholder="Buscar usuário por nome, e-mail, CPF ou matrícula..."
          value={userSearch}
          onChange={(e) => {
            setUserSearch(e.target.value)
            setShowUserDropdown(true)
            setValue('userId', undefined as never)
          }}
          onFocus={() => setShowUserDropdown(true)}
          className="w-full rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 focus:outline-none focus:border-terracotta"
        />
        {showUserDropdown && userSearch.trim().length >= 2 && (
          <div className="border border-brown-200 rounded-lg shadow-md max-h-48 overflow-y-auto">
            {userMatches.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  setValue('userId', user.id, { shouldValidate: true })
                  setUserSearch(`${user.fullName} — ${user.email}`)
                  setShowUserDropdown(false)
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-cream"
              >
                {user.fullName} — {user.email}
              </button>
            ))}
            {!usersLoading && userMatches.length === 0 && (
              <p className="px-3 py-2 text-sm text-brown-400">Nenhum usuário encontrado</p>
            )}
          </div>
        )}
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
