import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument, CopiesDocument, PublicationTypesDocument } from '@/gql/__generated__/graphql'
import { CatalogClient } from './components/CatalogClient'

const PAGE_SIZE = 20

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; isbn?: string; page?: string; typeId?: string }>
}) {
  const { q, isbn, page: pageParam, typeId } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)
  const parsedTypeId = typeId ? Number(typeId) : undefined

  const client = await getApolloClient()

  const [publicationsRes, copiesRes, typesRes] = await Promise.allSettled([
    client.query({
      query: PublicationsDocument,
      variables: {
        pagination: { page, limit: PAGE_SIZE },
        filter: {
          ...(q ? { title: q } : {}),
          ...(isbn ? { isbn } : {}),
          ...(parsedTypeId ? { publicationTypeId: parsedTypeId } : {}),
        },
      },
    }),
    client.query({ query: CopiesDocument }),
    client.query({ query: PublicationTypesDocument }),
  ])

  if (publicationsRes.status === 'rejected') {
    throw new Error('Não foi possível carregar o catálogo. Tente novamente.')
  }

  const { items: publications, total, totalPages } = publicationsRes.value.data.publications

  const copies = copiesRes.status === 'fulfilled' ? (copiesRes.value.data?.copies ?? []) : []
  const publicationTypes = typesRes.status === 'fulfilled' ? (typesRes.value.data?.publicationTypes ?? []) : []

  const copyCountByPublication = copies.reduce<Record<number, { total: number; available: number }>>(
    (acc, copy) => {
      if (!acc[copy.publicationId]) acc[copy.publicationId] = { total: 0, available: 0 }
      acc[copy.publicationId].total++
      if (copy.status === 'AVAILABLE') acc[copy.publicationId].available++
      return acc
    },
    {},
  )

  const publicationsWithAvailability = publications.map((pub) => ({
    ...pub,
    availableCopies: copyCountByPublication[pub.id]?.available ?? 0,
    totalCopies: copyCountByPublication[pub.id]?.total ?? 0,
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-4xl text-brown-900 mb-2">Catálogo de Livros</h1>
        <p className="text-brown-600 font-sans">{total} obras no acervo</p>
      </div>
      <CatalogClient
        publications={publicationsWithAvailability}
        publicationTypes={publicationTypes}
        total={total}
        currentPage={page}
        totalPages={totalPages}
        initialQuery={q ?? ''}
        initialIsbn={isbn ?? ''}
        initialTypeId={parsedTypeId ?? null}
      />
    </div>
  )
}
