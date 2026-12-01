'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useApolloClient, gql } from '@apollo/client'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { publicationSchema, type PublicationFormValues } from '../validators/publication'
import { graphql } from '@/gql/__generated__'
import {
  ACCEPT_ATTRIBUTE,
  coverFileProblem,
  uploadCover,
} from '@/lib/covers/upload'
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

// Searched on the server: the API returns one page of authors, so the form
// asks for the ones matching what was typed instead of holding the list.
const AuthorsQuery = gql`
  query AuthorsForForm($name: String) {
    authors(filter: { name: $name }) {
      id
      name
    }
  }
`

const CreateAuthorMutation = gql`
  mutation CreateAuthorInline($input: CreateAuthorInput!) {
    createAuthor(input: $input) {
      id
      name
    }
  }
`

interface Author { id: number; name: string }
interface CreatePublicationTypeResult { createPublicationType: { id: number; description: string } }
interface CreateAuthorResult { createAuthor: Author }
interface AuthorsQueryResult { authors: Author[] }

const RemoveCoverMutation = gql`
  mutation RemovePublicationCoverForm($publicationId: Int!) {
    removePublicationCover(publicationId: $publicationId) {
      id
      coverUrl
    }
  }
`

interface PublicationFormProps {
  publicationId?: number
  defaultValues?: Partial<PublicationFormValues>
  defaultAuthors?: Author[]
  defaultCoverUrl?: string | null
}

export function PublicationForm({ publicationId, defaultValues, defaultAuthors, defaultCoverUrl }: PublicationFormProps) {
  const router = useRouter()
  // Set once createPublication succeeds, so a resubmit after a failed cover
  // upload updates that publication instead of creating a duplicate.
  const [createdId, setCreatedId] = useState<number>()
  const effectiveId = publicationId ?? createdId
  const isEditing = effectiveId !== undefined
  const apollo = useApolloClient()

  // Cover: the file goes straight to the storage, never through this app.
  // On a new publication there is no id to attach it to yet, so it waits for
  // the save and is uploaded right after.
  const [coverUrl, setCoverUrl] = useState<string | null>(defaultCoverUrl ?? null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [coverError, setCoverError] = useState<string | null>(null)
  const [removeCover] = useMutation(RemoveCoverMutation)

  const pickCover = (file: File | null) => {
    setCoverError(null)
    if (!file) return
    const problem = coverFileProblem(file)
    if (problem) {
      setCoverError(problem)
      return
    }
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const dropCover = async () => {
    setCoverError(null)
    setCoverFile(null)
    setCoverPreview(null)
    if (!isEditing || !coverUrl) return
    try {
      await removeCover({ variables: { publicationId: effectiveId } })
      setCoverUrl(null)
      router.refresh()
    } catch (err: unknown) {
      setCoverError(err instanceof Error ? err.message : 'Não foi possível remover a capa.')
    }
  }

  // Publication type
  const [showNewType, setShowNewType] = useState(false)
  const [newTypeDescription, setNewTypeDescription] = useState('')
  const [newTypeError, setNewTypeError] = useState<string | null>(null)

  // Authors
  const [selectedAuthors, setSelectedAuthors] = useState<Author[]>(defaultAuthors ?? [])
  const [authorSearch, setAuthorSearch] = useState('')
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false)
  const [creatingAuthor, setCreatingAuthor] = useState(false)
  const [authorError, setAuthorError] = useState<string | null>(null)
  const authorInputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { data: typesData, refetch: refetchTypes } = useQuery(PublicationTypesDocument)
  const trimmedAuthorSearch = authorSearch.trim()
  const { data: authorsData, refetch: refetchAuthors } = useQuery<AuthorsQueryResult>(
    AuthorsQuery,
    {
      variables: { name: trimmedAuthorSearch },
      skip: trimmedAuthorSearch.length < 2,
    },
  )
  const publicationTypes = typesData?.publicationTypes ?? []
  const matchingAuthors: Author[] = authorsData?.authors ?? []

  const filteredAuthors = matchingAuthors.filter(
    (a) => !selectedAuthors.some((s) => s.id === a.id),
  )
  const exactMatch = matchingAuthors.some(
    (a) => a.name.toLowerCase() === trimmedAuthorSearch.toLowerCase(),
  )

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        authorInputRef.current &&
        !authorInputRef.current.contains(e.target as Node)
      ) {
        setShowAuthorDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const [createPublication] = useMutation(CreatePublicationMutation)
  const [updatePublication] = useMutation(UpdatePublicationMutation)
  const [createPublicationType, { loading: creatingType }] = useMutation<CreatePublicationTypeResult>(
    CreatePublicationTypeMutation,
  )
  const [createAuthor] = useMutation<CreateAuthorResult>(CreateAuthorMutation)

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
      setNewTypeError('Nome do tipo é obrigatório')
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
      setNewTypeError(err instanceof Error ? err.message : 'Erro ao criar tipo')
    }
  }

  const selectAuthor = (author: Author) => {
    setSelectedAuthors((prev) => [...prev, author])
    setAuthorSearch('')
    setShowAuthorDropdown(false)
    authorInputRef.current?.focus()
  }

  const handleCreateAuthor = async () => {
    const name = authorSearch.trim()
    if (!name) return
    setCreatingAuthor(true)
    setAuthorError(null)
    try {
      const result = await createAuthor({ variables: { input: { name } } })
      const newAuthor = result.data?.createAuthor
      if (newAuthor) {
        await refetchAuthors()
        selectAuthor(newAuthor)
      }
    } catch (err) {
      setAuthorError(err instanceof Error ? err.message : 'Erro ao criar autor')
    } finally {
      setCreatingAuthor(false)
    }
  }

  const removeAuthor = (id: number) => setSelectedAuthors((prev) => prev.filter((a) => a.id !== id))

  const onSubmit = async (values: PublicationFormValues) => {
    if (selectedAuthors.length === 0) {
      setError('root', { message: 'Selecione pelo menos um autor.' })
      return
    }
    try {
      const authors = selectedAuthors.map((a) => ({ authorId: a.id, role: 'MAIN_AUTHOR' as const }))
      if (isEditing) {
        await updatePublication({
          variables: {
            id: effectiveId,
            input: {
              title: values.title,
              publicationYear: values.publicationYear,
              isbn: values.isbn || null,
              publisher: values.publisher || null,
              edition: values.edition || null,
              publicationTypeId: values.publicationTypeId,
              authors,
            },
          },
        })
        if (coverFile) await uploadCover(apollo, effectiveId, coverFile)
        router.push(`/operator/catalog/${effectiveId}`)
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
              authors,
            },
          },
        })
        const id = result.data?.createPublication.id
        if (id) setCreatedId(id)
        // Only now does the cover have a publication to belong to.
        if (coverFile && id) {
          try {
            await uploadCover(apollo, id, coverFile)
          } catch {
            setError('root', {
              message: 'Publicação criada, mas o envio da capa falhou. Tente enviar novamente.',
            })
            return
          }
        }
        router.push(`/operator/catalog/${id}`)
      }
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'Ocorreu um erro. Tente novamente.' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <Input
        label="Título"
        error={errors.title?.message}
        {...register('title')}
      />
      <Input
        label="Ano de publicação"
        type="number"
        error={errors.publicationYear?.message}
        {...register('publicationYear', { valueAsNumber: true })}
      />
      <Input
        label="ISBN (opcional)"
        error={errors.isbn?.message}
        {...register('isbn')}
      />
      <Input
        label="Editora (opcional)"
        error={errors.publisher?.message}
        {...register('publisher')}
      />
      <Input
        label="Edição (opcional)"
        error={errors.edition?.message}
        {...register('edition')}
      />

      {/* Cover */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-brown-900" htmlFor="cover">
          Capa (opcional)
        </label>

        <div className="flex items-start gap-4">
          {coverPreview || coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPreview ?? coverUrl ?? ''}
              alt="Prévia da capa"
              className="w-24 h-32 object-cover rounded-lg border border-brown-200 bg-cream-dark"
            />
          ) : (
            <div className="w-24 h-32 rounded-lg border border-dashed border-brown-300 bg-cream-dark flex items-center justify-center text-brown-400 text-xs text-center px-2">
              Sem capa
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <input
              id="cover"
              type="file"
              accept={ACCEPT_ATTRIBUTE}
              onChange={(e) => pickCover(e.target.files?.[0] ?? null)}
              className="text-sm text-brown-700 file:mr-3 file:rounded-lg file:border-0 file:bg-brown-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brown-900 hover:file:bg-brown-200"
            />
            <p className="text-xs text-brown-600">
              JPG, PNG, WebP ou GIF, até 5 MB.
              {!isEditing && ' Enviada assim que a publicação for salva.'}
            </p>
            {(coverPreview || coverUrl) && (
              <button
                type="button"
                onClick={dropCover}
                className="self-start text-sm text-red-600 hover:underline"
              >
                Remover capa
              </button>
            )}
          </div>
        </div>

        {coverError && (
          <p role="alert" className="text-sm text-red-500 mt-1">
            {coverError}
          </p>
        )}
      </div>

      {/* Authors combobox */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-brown-900">
          Autores
        </label>

        {selectedAuthors.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-1">
            {selectedAuthors.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-1 bg-cream-dark border border-brown-200 text-brown-900 text-xs font-sans px-2 py-1 rounded-full"
              >
                {a.name}
                <button
                  type="button"
                  onClick={() => removeAuthor(a.id)}
                  className="text-brown-500 hover:text-terracotta ml-0.5"
                  aria-label={`Remover ${a.name}`}
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            ref={authorInputRef}
            type="text"
            value={authorSearch}
            onChange={(e) => { setAuthorSearch(e.target.value); setShowAuthorDropdown(true); setAuthorError(null) }}
            onFocus={() => setShowAuthorDropdown(true)}
            placeholder="Buscar ou adicionar autor..."
            className="w-full rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:border-terracotta"
          />

          {showAuthorDropdown && authorSearch.trim() !== '' && (
            <div
              ref={dropdownRef}
              className="absolute z-10 mt-1 w-full bg-white border border-brown-200 rounded-lg shadow-md max-h-48 overflow-y-auto"
            >
              {filteredAuthors.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); selectAuthor(a) }}
                  className="w-full text-left px-3 py-2 text-sm text-brown-900 hover:bg-cream transition-colors"
                >
                  {a.name}
                </button>
              ))}
              {!exactMatch && authorSearch.trim() !== '' && (
                <button
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); void handleCreateAuthor() }}
                  disabled={creatingAuthor}
                  className="w-full text-left px-3 py-2 text-sm text-terracotta font-medium hover:bg-cream transition-colors border-t border-brown-100 disabled:opacity-50"
                >
                  {creatingAuthor ? 'Criando...' : `+ Criar "${authorSearch.trim()}"`}
                </button>
              )}
              {filteredAuthors.length === 0 && exactMatch && (
                <p className="px-3 py-2 text-sm text-brown-400">Já adicionado</p>
              )}
            </div>
          )}
        </div>
        {authorError && <p className="text-xs text-red-500">{authorError}</p>}
      </div>

      {/* Publication type */}
      <div className="flex flex-col gap-1">
        <label htmlFor="publicationTypeId" className="text-sm font-medium text-brown-900">
          Tipo de publicação
        </label>
        <select
          id="publicationTypeId"
          className="rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 focus:outline-none focus:border-terracotta bg-white"
          {...register('publicationTypeId', { valueAsNumber: true })}
        >
          <option value="">Selecione um tipo...</option>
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
            + Adicionar novo tipo
          </button>
        ) : (
          <div className="mt-2 flex items-start gap-2">
            <div className="flex-1">
              <input
                type="text"
                value={newTypeDescription}
                onChange={(e) => { setNewTypeDescription(e.target.value); setNewTypeError(null) }}
                placeholder="Nome do tipo..."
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
              Adicionar
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setShowNewType(false); setNewTypeDescription(''); setNewTypeError(null) }}
              className="shrink-0"
            >
              Cancelar
            </Button>
          </div>
        )}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? 'Salvar alterações' : 'Criar publicação'}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
