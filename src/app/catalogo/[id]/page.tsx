import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Star, ArrowLeft, BookMarked, Clock, Hash } from 'lucide-react'
import { books } from '@/data/mockData'

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const book = books.find((b) => b.id === id)
  if (!book) notFound()

  const related = books.filter((b) => b.id !== book.id && b.genre.some((g) => book.genre.includes(g))).slice(0, 3)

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
            {book.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <BookOpen size={80} className="text-[#E8C4A0] opacity-40" />
            )}
          </div>

          {/* Availability card */}
          <div className={`mt-4 rounded-xl p-4 border ${
            book.availableCopies > 0
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className={`font-semibold font-sans text-sm mb-1 ${book.availableCopies > 0 ? 'text-green-800' : 'text-red-800'}`}>
              {book.availableCopies > 0 ? 'Disponível para empréstimo' : 'Todos os exemplares emprestados'}
            </div>
            <div className={`text-xs font-sans ${book.availableCopies > 0 ? 'text-green-700' : 'text-red-700'}`}>
              {book.availableCopies} de {book.totalCopies} {book.totalCopies === 1 ? 'exemplar disponível' : 'exemplares disponíveis'}
            </div>
          </div>

          {book.availableCopies > 0 && (
            <button className="w-full mt-3 bg-[#C4522A] hover:bg-[#9E3F1F] text-white font-sans font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
              <BookMarked size={18} />
              Reservar este livro
            </button>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap gap-2 mb-4">
            {book.genre.map((g) => (
              <span key={g} className="text-xs bg-[#F2EDE3] text-[#7A4419] border border-[#E8C4A0] px-3 py-1 rounded-full font-sans">
                {g}
              </span>
            ))}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#2C1810] leading-tight mb-2">{book.title}</h1>
          <p className="text-lg text-[#7A4419] font-sans mb-4">{book.author}</p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={18}
                  className={star <= Math.round(book.rating) ? 'text-[#DAA520] fill-[#DAA520]' : 'text-[#E8C4A0]'}
                />
              ))}
              <span className="text-sm text-[#9B5B2A] font-medium ml-1">{book.rating}/5</span>
            </div>
          </div>

          <p className="text-[#5C3317] font-sans leading-relaxed text-base mb-8">{book.description}</p>

          {/* Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { icon: Clock, label: 'Ano de publicação', value: String(book.year) },
              { icon: Hash, label: 'Páginas', value: `${book.pages} páginas` },
              { icon: BookOpen, label: 'ISBN', value: book.isbn },
            ].map((item, i) => (
              <div key={i} className="bg-[#F2EDE3] rounded-xl p-4 border border-[#E8C4A0]">
                <item.icon size={16} className="text-[#C4522A] mb-2" />
                <div className="text-xs text-[#9B5B2A] font-sans mb-1">{item.label}</div>
                <div className="text-sm font-semibold text-[#2C1810] font-sans">{item.value}</div>
              </div>
            ))}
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
                  {b.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.cover} alt={b.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen size={24} className="text-[#E8C4A0] opacity-50" />
                  )}
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-[#2C1810] group-hover:text-[#C4522A] transition-colors line-clamp-2 leading-tight mb-1">
                    {b.title}
                  </h3>
                  <p className="text-xs text-[#7A4419] font-sans">{b.author}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star size={11} className="text-[#DAA520] fill-[#DAA520]" />
                    <span className="text-xs text-[#9B5B2A]">{b.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
