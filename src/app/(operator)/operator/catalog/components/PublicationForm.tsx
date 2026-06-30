'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { publicationSchema, type PublicationFormValues } from '../validators/publication'

const PublicationTypesQuery = graphql(`
  query PublicationTypes {
    publicationTypes {
      id
      description
    }
  }
`)

interface Props {
  defaultValues?: Partial<PublicationFormValues>
  onSubmit: (values: PublicationFormValues) => Promise<void>
  submitLabel?: string
}

export function PublicationForm({ defaultValues, onSubmit, submitLabel = 'Save' }: Props) {
  const { data: typesData } = useQuery(PublicationTypesQuery)
  const types = typesData?.publicationTypes ?? []

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <Input
        label="Title"
        error={errors.title?.message}
        {...register('title')}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Publication year
        </label>
        <input
          type="number"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          {...register('publicationYear', { valueAsNumber: true })}
        />
        {errors.publicationYear && (
          <p className="mt-1 text-xs text-red-600">{errors.publicationYear.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          {...register('publicationTypeId', { valueAsNumber: true })}
        >
          <option value="">Select type…</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>{t.description}</option>
          ))}
        </select>
        {errors.publicationTypeId && (
          <p className="mt-1 text-xs text-red-600">{errors.publicationTypeId.message}</p>
        )}
      </div>

      <Input
        label="ISBN (optional)"
        error={errors.isbn?.message}
        {...register('isbn')}
      />

      <Input
        label="Publisher (optional)"
        error={errors.publisher?.message}
        {...register('publisher')}
      />

      <Input
        label="Edition (optional)"
        error={errors.edition?.message}
        {...register('edition')}
      />

      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
