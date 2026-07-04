import Link from 'next/link'
import { BookOpen, ArrowRight } from 'lucide-react'

export interface FeaturedBook {
  id: number
  title: string
  author: string | null
  year: number
  coverUrl: string | null
  available: boolean
}

export function FeaturedBooks({ books }: { books: FeaturedBook[] }) {
  if (books.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="font-serif text-3xl text-[#2C1810] mb-8">Destaques do Acervo</h2>
        <p className="text-[#B87340] font-sans text-sm">Nenhuma obra disponível no momento.</p>
      </section>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-serif text-3xl text-[#2C1810]">Destaques do Acervo</h2>
          <p className="text-[#7A4419] font-sans mt-1">Obras imperdíveis do nosso acervo</p>
        </div>
        <Link
          href="/catalogo"
          className="hidden sm:inline-flex items-center gap-1.5 text-[#C4522A] hover:text-[#9E3F1F] font-medium text-sm transition-colors"
        >
          Ver todos <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {books.map((book) => (
          <Link
            key={book.id}
            href={`/catalogo/${book.id}`}
            className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-[#F2EDE3] hover:shadow-md hover:border-[#E8C4A0] transition-all duration-300"
          >
            <div className="h-48 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] flex items-center justify-center relative overflow-hidden">
              {book.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <BookOpen size={48} className="text-[#E8C4A0] opacity-50" />
              )}
              <div
                className={`absolute top-3 right-3 text-xs font-sans font-semibold px-2 py-1 rounded-full ${
                  book.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {book.available ? 'Disponível' : 'Emprestado'}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-serif text-[#2C1810] font-semibold text-base leading-tight group-hover:text-[#C4522A] transition-colors line-clamp-2 mb-1">
                {book.title}
              </h3>
              <p className="text-sm text-[#7A4419] font-sans mb-3">{book.author ?? '—'}</p>
              <div className="flex items-center justify-end">
                <span className="text-xs text-[#B87340]">{book.year}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
