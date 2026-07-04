'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, gql } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { publicationSchema, type PublicationFormValues } from '../validators/publication'
import { graphql } from '@/gql/__generated__'
import { PublicationTypesDocument } from '@/gql/__generated__/graphql'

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

const CreatePublicationTypeMutation = gql`
  mutation CreatePublicationTypeInline($input: CreatePublicationTypeInput!) {
    createPublicationType(input: $input) {
      id
      description
    }
  }
`

interface CreatePublicationTypeResult {
  createPublicationType: { id: number; description: string }
}

interface PublicationFormProps {
  publicationId?: number
  defaultValues?: Partial<PublicationFormValues>
}

export function PublicationForm({ publicationId, defaultValues }: PublicationFormProps) {
  const router = useRouter()
  const isEditing = publicationId !== undefined

  const [showNewType, setShowNewType] = useState(false)
  const [newTypeDescription, setNewTypeDescription] = useState('')
  const [newTypeError, setNewTypeError] = useState<string | null>(null)

  const { data: typesData, refetch: refetchTypes } = useQuery(PublicationTypesDocument)
  const publicationTypes = typesData?.publicationTypes ?? []

  const [createPublication] = useMutation(CreatePublicationMutation)
  const [updatePublication] = useMutation(UpdatePublicationMutation)
  const [createPublicationType, { loading: creatingType }] = useMutation<CreatePublicationTypeResult>(
    CreatePublicationTypeMutation,
  )

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues,
  })

  const handleAddNewType = async () => {
    const description = newTypeDescription.trim()
    if (!description) {
      setNewTypeError('Description is required')
      return
    }
    setNewTypeError(null)
    try {
      const result = await createPublicationType({ variables: { input: { description } } })
      const newType = result.data?.createPublicationType
      if (newType) {
        await refetchTypes()
        setValue('publicationTypeId', newType.id)
        setNewTypeDescription('')
        setShowNewType(false)
      }
    } catch (err) {
      setNewTypeError(err instanceof Error ? err.message : 'Failed to create type')
    }
  }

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
        <label htmlFor="publicationTypeId" className="text-sm font-medium text-brown-900">
          Publication Type
        </label>
        <select
          id="publicationTypeId"
          className="rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 focus:outline-none focus:border-terracotta bg-white"
          {...register('publicationTypeId', { valueAsNumber: true })}
        >
          <option value="">Select a type...</option>
          {publicationTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.description}
            </option>
          ))}
        </select>
        {errors.publicationTypeId && (
          <p className="text-xs text-red-500">{errors.publicationTypeId.message}</p>
        )}

        {!showNewType ? (
          <button
            type="button"
            onClick={() => setShowNewType(true)}
            className="self-start mt-1 text-xs text-terracotta hover:text-terracotta-dark font-medium"
          >
            + Add new type
          </button>
        ) : (
          <div className="mt-2 flex items-start gap-2">
            <div className="flex-1">
              <input
                type="text"
                value={newTypeDescription}
                onChange={(e) => { setNewTypeDescription(e.target.value); setNewTypeError(null) }}
                placeholder="Type name..."
                className="w-full rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 focus:outline-none focus:border-terracotta"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleAddNewType() } }}
              />
              {newTypeError && <p className="text-xs text-red-500 mt-1">{newTypeError}</p>}
            </div>
            <Button
              type="button"
              onClick={() => void handleAddNewType()}
              loading={creatingType}
              className="shrink-0"
            >
              Add
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setShowNewType(false); setNewTypeDescription(''); setNewTypeError(null) }}
              className="shrink-0"
            >
              Cancel
            </Button>
          </div>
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
