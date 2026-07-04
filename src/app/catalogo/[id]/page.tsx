import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, ArrowLeft, BookMarked, Clock, Hash, Building } from 'lucide-react'
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument, CopiesDocument, PublicationsDocument } from '@/gql/__generated__/graphql'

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 text-[#7A4419] hover:text-[#C4522A] font-sans text-sm font-medium mb-8 transition-colors"
      >
        <ArrowLeft size={16} />
        Voltar ao catálogo
      </Link>

      <div className="grid lg:grid-cols-3 gap-10 mb-16">
        {/* Cover */}
        <div className="lg:col-span-1">
          <div className="aspect-[3/4] bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] rounded-2xl overflow-hidden shadow-xl flex items-center justify-center">
            {pub.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pub.coverUrl} alt={pub.title} className="w-full h-full object-cover" />
            ) : (
              <BookOpen size={80} className="text-[#E8C4A0] opacity-40" />
            )}
          </div>

          <div className={`mt-4 rounded-xl p-4 border ${
            availableCopies > 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            <div className={`font-semibold font-sans text-sm mb-1 ${availableCopies > 0 ? 'text-green-800' : 'text-red-800'}`}>
              {availableCopies > 0 ? 'Disponível para empréstimo' : 'Todos os exemplares emprestados'}
            </div>
            <div className={`text-xs font-sans ${availableCopies > 0 ? 'text-green-700' : 'text-red-700'}`}>
              {availableCopies} de {totalCopies} {totalCopies === 1 ? 'exemplar disponível' : 'exemplares disponíveis'}
            </div>
          </div>

          {availableCopies > 0 && (
            <div className="mt-3 flex items-start gap-3 bg-[#F2EDE3] border border-[#E8C4A0] rounded-xl p-4 text-sm font-sans text-[#7A4419]">
              <BookMarked size={18} className="text-[#C4522A] shrink-0 mt-0.5" />
              <span>Para solicitar o empréstimo, dirija-se ao balcão da biblioteca com sua carteirinha.</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          {pub.publicationType && (
            <span className="text-xs bg-[#F2EDE3] text-[#7A4419] border border-[#E8C4A0] px-3 py-1 rounded-full font-sans inline-block mb-4">
              {pub.publicationType.description}
            </span>
          )}

          <h1 className="font-serif text-3xl sm:text-4xl text-[#2C1810] leading-tight mb-2">{pub.title}</h1>
          <p className="text-lg text-[#7A4419] font-sans mb-6">{authorNames}</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-[#F2EDE3] rounded-xl p-4 border border-[#E8C4A0]">
              <Clock size={16} className="text-[#C4522A] mb-2" />
              <div className="text-xs text-[#9B5B2A] font-sans mb-1">Ano de publicação</div>
              <div className="text-sm font-semibold text-[#2C1810] font-sans">{pub.publicationYear}</div>
            </div>
            {pub.isbn && (
              <div className="bg-[#F2EDE3] rounded-xl p-4 border border-[#E8C4A0]">
                <Hash size={16} className="text-[#C4522A] mb-2" />
                <div className="text-xs text-[#9B5B2A] font-sans mb-1">ISBN</div>
                <div className="text-sm font-semibold text-[#2C1810] font-sans">{pub.isbn}</div>
              </div>
            )}
            {pub.publisher && (
              <div className="bg-[#F2EDE3] rounded-xl p-4 border border-[#E8C4A0]">
                <Building size={16} className="text-[#C4522A] mb-2" />
                <div className="text-xs text-[#9B5B2A] font-sans mb-1">Editora</div>
                <div className="text-sm font-semibold text-[#2C1810] font-sans">{pub.publisher}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl text-[#2C1810] mb-6">Você também pode gostar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((b) => (
              <Link
                key={b.id}
                href={`/catalogo/${b.id}`}
                className="group flex gap-4 bg-white rounded-2xl p-4 border border-[#F2EDE3] hover:border-[#D4956A] hover:shadow-sm transition-all"
              >
                <div className="w-16 h-20 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {b.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.coverUrl} alt={b.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen size={24} className="text-[#E8C4A0] opacity-50" />
                  )}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-[#2C1810] group-hover:text-[#C4522A] transition-colors line-clamp-2 leading-tight mb-1">
                    {b.title}
                  </h3>
                  <p className="text-xs text-[#7A4419] font-sans">{b.authors?.[0]?.name ?? ''}</p>
                  <p className="text-xs text-[#B87340] mt-1">{b.publicationYear}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
