import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, ArrowLeft, BookMarked, Clock, Hash, Building, Layers } from 'lucide-react'
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument, CopiesDocument, PublicationsDocument } from '@/gql/__generated__/graphql'
import { site } from '@/lib/site'
import { bookDescription, bookJsonLd, jsonLdHtml, type SeoBook } from '@/lib/seo/book'

/**
 * Every book page used to answer with the site's own title and description,
 * so two different books were indistinguishable in a result list and a
 * shared link showed nothing about the book.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const publicationId = parseInt(id, 10)
  if (isNaN(publicationId)) return {}

  const client = await getApolloClient()
  const result = await client
    .query({ query: PublicationDocument, variables: { id: publicationId } })
    .catch(() => null)

  const book = result?.data?.publication as SeoBook | undefined
  if (!book) return {}

  const path = `/catalogo/${publicationId}`
  const description = bookDescription(book)

  return {
    title: book.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'book',
      title: book.title,
      description,
      url: path,
      ...(book.coverUrl ? { images: [{ url: book.coverUrl }] } : {}),
    },
    twitter: {
      card: book.coverUrl ? 'summary_large_image' : 'summary',
      title: book.title,
      description,
    },
  }
}

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const publicationId = parseInt(id, 10)
  if (isNaN(publicationId)) notFound()

  const client = await getApolloClient()

  const [pubRes, copiesRes] = await Promise.allSettled([
    client.query({ query: PublicationDocument, variables: { id: publicationId } }),
    client.query({ query: CopiesDocument, variables: { filter: { publicationId } } }),
  ])

  if (pubRes.status === 'rejected') throw new Error('Não foi possível carregar este livro. Tente novamente.')
  if (!pubRes.value.data?.publication) notFound()

  const pub = pubRes.value.data.publication
  const copies = copiesRes.status === 'fulfilled' ? (copiesRes.value.data?.copies ?? []) : []
  const totalCopies = copies.length
  const availableCopies = copies.filter((c) => c.status === 'AVAILABLE').length

  const relatedRes = await client.query({
    query: PublicationsDocument,
    variables: {
      pagination: { page: 1, limit: 10 },
      filter: pub.publicationTypeId ? { publicationTypeId: pub.publicationTypeId } : undefined,
    },
  })
  const related = (relatedRes.data?.publications?.items ?? [])
    .filter((p) => p.id !== pub.id)
    .slice(0, 3)

  const authorNames = pub.authors?.map((a) => a.name).join(', ') ?? 'Autor desconhecido'
  const jsonLd = bookJsonLd(pub as SeoBook, `${site.url}/catalogo/${pub.id}`)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Read by search engines, invisible to readers. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 text-brown-600 hover:text-terracotta font-sans text-sm font-medium mb-8 transition-colors"
      >
        <ArrowLeft size={16} />
        Voltar ao catálogo
      </Link>

      <div className="grid lg:grid-cols-3 gap-10 mb-16">
        {/* Cover */}
        <div className="lg:col-span-1">
          <div className="aspect-[3/4] bg-gradient-to-br from-brown-500 to-brown-900 rounded-2xl overflow-hidden shadow-xl flex items-center justify-center">
            {pub.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pub.coverUrl} alt={pub.title} className="w-full h-full object-cover" />
            ) : (
              <BookOpen size={80} className="text-brown-200 opacity-40" />
            )}
          </div>

          <div className={`mt-4 rounded-xl p-4 border ${
            totalCopies === 0
              ? 'bg-cream-dark border-brown-200'
              : availableCopies > 0
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className={`font-semibold font-sans text-sm mb-1 ${
              totalCopies === 0 ? 'text-brown-600' : availableCopies > 0 ? 'text-green-800' : 'text-red-800'
            }`}>
              {totalCopies === 0
                ? 'Sem exemplares cadastrados'
                : availableCopies > 0
                ? 'Disponível para empréstimo'
                : 'Todos os exemplares emprestados'}
            </div>
            {totalCopies > 0 && (
              <div className={`text-xs font-sans ${availableCopies > 0 ? 'text-green-700' : 'text-red-700'}`}>
                {availableCopies} de {totalCopies} {totalCopies === 1 ? 'exemplar disponível' : 'exemplares disponíveis'}
              </div>
            )}
          </div>

          {availableCopies > 0 && (
            <div className="mt-3 flex items-start gap-3 bg-cream-dark border border-brown-200 rounded-xl p-4 text-sm font-sans text-brown-600">
              <BookMarked size={18} className="text-terracotta shrink-0 mt-0.5" />
              <span>Para solicitar o empréstimo, dirija-se ao balcão da biblioteca com sua carteirinha.</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          {pub.publicationType && (
            <span className="text-xs bg-cream-dark text-brown-600 border border-brown-200 px-3 py-1 rounded-full font-sans inline-block mb-4">
              {pub.publicationType.description}
            </span>
          )}

          <h1 className="font-serif text-3xl sm:text-4xl text-brown-900 leading-tight mb-2">{pub.title}</h1>
          <p className="text-lg text-brown-600 font-sans mb-6">{authorNames}</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-cream-dark rounded-xl p-4 border border-brown-200">
              <Clock size={16} className="text-terracotta mb-2" />
              <div className="text-xs text-brown-500 font-sans mb-1">Ano de publicação</div>
              <div className="text-sm font-semibold text-brown-900 font-sans">{pub.publicationYear}</div>
            </div>
            {pub.isbn && (
              <div className="bg-cream-dark rounded-xl p-4 border border-brown-200">
                <Hash size={16} className="text-terracotta mb-2" />
                <div className="text-xs text-brown-500 font-sans mb-1">ISBN</div>
                <div className="text-sm font-semibold text-brown-900 font-sans">{pub.isbn}</div>
              </div>
            )}
            {pub.publisher && (
              <div className="bg-cream-dark rounded-xl p-4 border border-brown-200">
                <Building size={16} className="text-terracotta mb-2" />
                <div className="text-xs text-brown-500 font-sans mb-1">Editora</div>
                <div className="text-sm font-semibold text-brown-900 font-sans">{pub.publisher}</div>
              </div>
            )}
            {pub.edition && (
              <div className="bg-cream-dark rounded-xl p-4 border border-brown-200">
                <Layers size={16} className="text-terracotta mb-2" />
                <div className="text-xs text-brown-500 font-sans mb-1">Edição</div>
                <div className="text-sm font-semibold text-brown-900 font-sans">{pub.edition}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl text-brown-900 mb-6">Você também pode gostar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((b) => (
              <Link
                key={b.id}
                href={`/catalogo/${b.id}`}
                className="group flex gap-4 bg-white rounded-2xl p-4 border border-cream-dark hover:border-brown-300 hover:shadow-sm transition-all"
              >
                <div className="w-16 h-20 bg-gradient-to-br from-brown-500 to-brown-900 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {b.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.coverUrl} alt={b.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen size={24} className="text-brown-200 opacity-50" />
                  )}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-brown-900 group-hover:text-terracotta transition-colors line-clamp-2 leading-tight mb-1">
                    {b.title}
                  </h3>
                  <p className="text-xs text-brown-600 font-sans">{b.authors?.[0]?.name ?? ''}</p>
                  <p className="text-xs text-brown-400 mt-1">{b.publicationYear}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
