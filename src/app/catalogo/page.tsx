import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument, PublicationTypesDocument } from '@/gql/__generated__/graphql'
import { CatalogClient } from './components/CatalogClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Catálogo',
  description:
    'Todo o acervo: busque por título, autor ou ISBN e veja quantos exemplares estão disponíveis para empréstimo.',
  alternates: { canonical: '/catalogo' },
  openGraph: {
    title: 'Catálogo',
    description:
      'Todo o acervo: busque por título, autor ou ISBN e veja quantos exemplares estão disponíveis para empréstimo.',
    url: '/catalogo',
  },
}

const PAGE_SIZE = 20

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; isbn?: string; page?: string; typeId?: string; available?: string }>
}) {
  const { q, isbn, page: pageParam, typeId, available } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)
  const parsedTypeId = typeId ? Number(typeId) : undefined
  const onlyAvailable = available === '1'

  const client = await getApolloClient()

  const [publicationsRes, typesRes] = await Promise.allSettled([
    client.query({
      query: PublicationsDocument,
      variables: {
        pagination: { page, limit: PAGE_SIZE },
        filter: {
          ...(q ? { title: q } : {}),
          ...(isbn ? { isbn } : {}),
          ...(parsedTypeId ? { publicationTypeId: parsedTypeId } : {}),
          ...(onlyAvailable ? { onlyWithAvailableCopy: true } : {}),
        },
      },
    }),
    client.query({ query: PublicationTypesDocument }),
  ])

  if (publicationsRes.status === 'rejected') {
    throw new Error('Não foi possível carregar o catálogo. Tente novamente.')
  }

  const { items: publications, total, totalPages } = publicationsRes.value.data.publications

  const publicationTypes = typesRes.status === 'fulfilled' ? (typesRes.value.data?.publicationTypes ?? []) : []

  // The API counts the copies of each book; this page used to read the whole
  // copies table and add them up here.
  const publicationsWithAvailability = publications.map((pub) => ({
    ...pub,
    availableCopies: pub.availableCopies ?? 0,
    totalCopies: pub.totalCopies ?? 0,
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
        initialAvailableOnly={onlyAvailable}
      />
    </div>
  )
}
