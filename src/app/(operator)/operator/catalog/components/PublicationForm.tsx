'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { publicationSchema, type PublicationFormValues } from '../validators/publication'
import { graphql } from '@/gql/__generated__'

const CreatePublicationMutation = graphql(`
  mutation CreatePublicationForm($input: CreatePublicationInput!) {
    createPublication(input: $input) {
      id
      title
      publicationYear
    }
  }
`)

const UpdatePublicationMutation = graphql(`
  mutation UpdatePublicationForm($id: Int!, $input: UpdatePublicationInput!) {
    updatePublication(id: $id, input: $input) {
      id
      title
      publicationYear
    }
  }
`)

interface PublicationFormProps {
  publicationId?: number
  defaultValues?: Partial<PublicationFormValues>
}

export function PublicationForm({ publicationId, defaultValues }: PublicationFormProps) {
  const router = useRouter()
  const isEditing = publicationId !== undefined

  const [createPublication] = useMutation(CreatePublicationMutation)
  const [updatePublication] = useMutation(UpdatePublicationMutation)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues,
  })

  const onSubmit = async (values: PublicationFormValues) => {
    try {
      if (isEditing) {
        await updatePublication({
          variables: {
            id: publicationId,
            input: {
              title: values.title,
              publicationYear: values.publicationYear,
              isbn: values.isbn || undefined,
              publisher: values.publisher || undefined,
              edition: values.edition || undefined,
              publicationTypeId: values.publicationTypeId,
            },
          },
        })
        router.push(`/operator/catalog/${publicationId}`)
        router.refresh()
      } else {
        const result = await createPublication({
          variables: {
            input: {
              title: values.title,
              publicationYear: values.publicationYear,
              isbn: values.isbn || undefined,
              publisher: values.publisher || undefined,
              edition: values.edition || undefined,
              publicationTypeId: values.publicationTypeId,
              authors: [],
            },
          },
        })
        const id = result.data?.createPublication.id
        router.push(`/operator/catalog/${id}`)
      }
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'An error occurred' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <Input
        label="Title"
        error={errors.title?.message}
        {...register('title')}
      />
      <Input
        label="Publication Year"
        type="number"
        error={errors.publicationYear?.message}
        {...register('publicationYear', { valueAsNumber: true })}
      />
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
      <div className="flex flex-col gap-1">
        <label htmlFor="publicationTypeId" className="text-sm font-medium text-[#2C1810]">
          Publication Type ID
        </label>
        <input
          id="publicationTypeId"
          type="number"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('publicationTypeId', { valueAsNumber: true })}
        />
        {errors.publicationTypeId && (
          <p className="text-xs text-red-500">{errors.publicationTypeId.message}</p>
        )}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? 'Save Changes' : 'Create Publication'}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
