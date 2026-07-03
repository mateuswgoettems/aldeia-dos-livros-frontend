import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument, CopiesDocument } from '@/gql/__generated__/graphql'
import { CatalogClient } from './components/CatalogClient'

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const client = await getApolloClient()

  const [publicationsRes, copiesRes] = await Promise.allSettled([
    client.query({ query: PublicationsDocument, variables: { pagination: { page: 1, limit: 100 } } }),
    client.query({ query: CopiesDocument }),
  ])

  if (publicationsRes.status === 'rejected') {
    const err = publicationsRes.reason
    console.error('[CatalogPage] publications query failed:', JSON.stringify(err?.graphQLErrors ?? err, null, 2))
    throw new Error('Não foi possível carregar o catálogo. Tente novamente.')
  }

  const publications = publicationsRes.value.data?.publications?.items ?? []

  const copies = copiesRes.status === 'fulfilled'
    ? (copiesRes.value.data?.copies ?? [])
    : []

  if (copiesRes.status === 'rejected') {
    console.error('[CatalogPage] copies query failed:', copiesRes.reason)
  }

  const copyCountByPublication = copies.reduce<Record<number, { total: number; available: number }>>((acc, copy) => {
    if (!acc[copy.publicationId]) acc[copy.publicationId] = { total: 0, available: 0 }
    acc[copy.publicationId].total++
    if (copy.status === 'AVAILABLE') acc[copy.publicationId].available++
    return acc
  }, {})

  const publicationsWithAvailability = publications.map((pub) => ({
    ...pub,
    availableCopies: copyCountByPublication[pub.id]?.available ?? 0,
    totalCopies: copyCountByPublication[pub.id]?.total ?? 0,
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-4xl text-[#2C1810] mb-2">Catálogo de Livros</h1>
        <p className="text-[#7A4419] font-sans">{publications.length} obras disponíveis no acervo</p>
      </div>
      <CatalogClient publications={publicationsWithAvailability} initialQuery={q} />
    </div>
  )
}
