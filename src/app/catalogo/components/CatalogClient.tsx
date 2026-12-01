'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Search, X, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'

type Publication = {
  id: number
  title: string
  authors: { id: number; name: string }[] | null
  publicationType: { id: number; description: string } | null
  publicationYear: number
  isbn: string | null
  coverUrl: string | null
  availableCopies: number
  totalCopies: number
}

type PublicationType = { id: number; description: string }

function buildCatalogUrl(params: { q?: string; isbn?: string; page?: number; typeId?: number | null; available?: boolean }) {
  const p = new URLSearchParams()
  if (params.q) p.set('q', params.q)
  if (params.isbn) p.set('isbn', params.isbn)
  if (params.page && params.page > 1) p.set('page', String(params.page))
  if (params.typeId) p.set('typeId', String(params.typeId))
  if (params.available) p.set('available', '1')
  const qs = p.toString()
  return qs ? `/catalogo?${qs}` : '/catalogo'
}

type SearchMode = 'title' | 'isbn'

export function CatalogClient({
  publications,
  publicationTypes,
  total,
  currentPage,
  totalPages,
  initialQuery,
  initialIsbn,
  initialTypeId,
  initialAvailableOnly,
}: {
  publications: Publication[]
  publicationTypes: PublicationType[]
  total: number
  currentPage: number
  totalPages: number
  initialQuery: string
  initialIsbn: string
  initialTypeId: number | null
  initialAvailableOnly: boolean
}) {
  const router = useRouter()
  const [searchMode, setSearchMode] = useState<SearchMode>(initialIsbn ? 'isbn' : 'title')
  const [query, setQuery] = useState(initialIsbn || initialQuery)
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchMode === 'isbn') {
      router.push(buildCatalogUrl({ isbn: query, typeId: initialTypeId, available: initialAvailableOnly }))
    } else {
      router.push(buildCatalogUrl({ q: query, typeId: initialTypeId, available: initialAvailableOnly }))
    }
  }

  const handleModeChange = (mode: SearchMode) => {
    setSearchMode(mode)
    setQuery('')
  }

  const handleTypeFilter = (typeId: number | null) => {
    router.push(buildCatalogUrl({ q: initialQuery, isbn: initialIsbn, typeId, available: initialAvailableOnly, page: 1 }))
  }

  const handleAvailableFilter = (available: boolean) => {
    router.push(buildCatalogUrl({ q: initialQuery, isbn: initialIsbn, typeId: initialTypeId, available, page: 1 }))
  }

  const handleClearFilters = () => {
    router.push(buildCatalogUrl({ q: initialQuery, isbn: initialIsbn, page: 1 }))
  }

  const activeFiltersCount = (initialTypeId ? 1 : 0) + (initialAvailableOnly ? 1 : 0)

  return (
    <div>
      {/* Search + filter toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <div className="flex gap-1 mb-2">
            {(['title', 'isbn'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleModeChange(mode)}
                className={`px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors ${
                  searchMode === mode
                    ? 'bg-brown-900 text-cream'
                    : 'text-brown-500 hover:text-brown-900'
                }`}
              >
                {mode === 'title' ? 'Título' : 'ISBN'}
              </button>
            ))}
          </div>
          <form onSubmit={handleSearch} className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown-500" />
            <input
              type={searchMode === 'isbn' ? 'text' : 'text'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchMode === 'isbn' ? 'Buscar por ISBN...' : 'Buscar por título...'}
              className="w-full pl-10 pr-10 py-3 bg-white border border-brown-200 rounded-xl text-brown-900 placeholder-brown-400 focus:outline-none focus:border-terracotta font-sans text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); router.push(buildCatalogUrl({ typeId: initialTypeId, available: initialAvailableOnly })) }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-500 hover:text-brown-900"
              >
                <X size={16} />
              </button>
            )}
          </form>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-sans text-sm font-medium transition-colors ${
            showFilters || activeFiltersCount > 0
              ? 'bg-terracotta border-terracotta text-white'
              : 'bg-white border-brown-200 text-brown-600 hover:border-terracotta hover:text-terracotta'
          }`}
        >
          <SlidersHorizontal size={16} />
          Filtros
          {activeFiltersCount > 0 && (
            <span className="bg-white text-terracotta rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-white border border-brown-200 rounded-2xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1">
              <p className="text-xs font-sans font-semibold text-brown-600 uppercase tracking-wider mb-3">Tipo</p>
              <div className="flex flex-wrap gap-2">
                {publicationTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => handleTypeFilter(initialTypeId === type.id ? null : type.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-sans font-medium transition-colors ${
                      initialTypeId === type.id
                        ? 'bg-terracotta text-white'
                        : 'bg-cream-dark text-brown-600 hover:bg-brown-200'
                    }`}
                  >
                    {type.description}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:border-l sm:pl-6 border-brown-200">
              <p className="text-xs font-sans font-semibold text-brown-600 uppercase tracking-wider mb-3">Disponibilidade</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={initialAvailableOnly}
                  onChange={(e) => handleAvailableFilter(e.target.checked)}
                  className="w-4 h-4 accent-terracotta"
                />
                <span className="text-sm text-brown-900 font-sans">Apenas disponíveis</span>
              </label>
            </div>
          </div>
          {(initialTypeId || initialAvailableOnly) && (
            <button
              onClick={handleClearFilters}
              className="mt-4 text-xs text-terracotta hover:text-terracotta-dark font-medium"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      <p className="text-sm text-brown-500 font-sans mb-5">
        {total} obras no acervo
      </p>

      {/* Grid */}
      {publications.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen size={48} className="text-brown-300 mx-auto mb-4 opacity-50" />
          <p className="font-serif text-xl text-brown-600">Nenhuma publicação encontrada</p>
          <p className="text-brown-400 font-sans mt-2 text-sm">Tente outros termos ou remova os filtros</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {publications.map((pub) => {
            const authorName = pub.authors?.[0]?.name ?? 'Autor desconhecido'
            const typeLabel = pub.publicationType?.description ?? 'Sem categoria'
            return (
              <Link
                key={pub.id}
                href={`/catalogo/${pub.id}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-cream-dark hover:shadow-md hover:border-brown-300 transition-all duration-300"
              >
                <div className="h-52 bg-gradient-to-br from-brown-500 to-brown-900 flex items-center justify-center relative overflow-hidden">
                  {pub.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pub.coverUrl}
                      alt={pub.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <BookOpen size={48} className="text-brown-200 opacity-50" />
                  )}
                  <div className={`absolute top-3 right-3 text-xs font-sans font-semibold px-2 py-1 rounded-full ${
                    pub.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {pub.availableCopies > 0 ? `${pub.availableCopies} disp.` : pub.totalCopies === 0 ? 'Sem exemplares' : 'Emprestado'}
                  </div>
                </div>
                <div className="p-4">
                  <span className="text-[10px] bg-cream-dark text-brown-600 px-2 py-0.5 rounded-full font-sans inline-block mb-2">
                    {typeLabel}
                  </span>
                  <h3 className="font-serif text-brown-900 font-semibold text-base leading-tight group-hover:text-terracotta transition-colors line-clamp-2 mb-1">
                    {pub.title}
                  </h3>
                  <p className="text-sm text-brown-600 font-sans mb-3">{authorName}</p>
                  <p className="text-xs text-brown-400">{pub.publicationYear}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          {currentPage > 1 ? (
            <Link
              href={buildCatalogUrl({ q: initialQuery, isbn: initialIsbn, typeId: initialTypeId, available: initialAvailableOnly, page: currentPage - 1 })}
              className="flex items-center gap-1 px-4 py-2 border border-brown-200 rounded-lg text-sm text-brown-900 hover:bg-cream-dark transition-colors"
            >
              <ChevronLeft size={16} />
              Anterior
            </Link>
          ) : (
            <span className="flex items-center gap-1 px-4 py-2 border border-brown-200 rounded-lg text-sm text-brown-400 opacity-50 cursor-not-allowed">
              <ChevronLeft size={16} />
              Anterior
            </span>
          )}

          <span className="px-4 py-2 text-sm text-brown-600 font-sans">
            {currentPage} / {totalPages}
          </span>

          {currentPage < totalPages ? (
            <Link
              href={buildCatalogUrl({ q: initialQuery, isbn: initialIsbn, typeId: initialTypeId, available: initialAvailableOnly, page: currentPage + 1 })}
              className="flex items-center gap-1 px-4 py-2 border border-brown-200 rounded-lg text-sm text-brown-900 hover:bg-cream-dark transition-colors"
            >
              Próximo
              <ChevronRight size={16} />
            </Link>
          ) : (
            <span className="flex items-center gap-1 px-4 py-2 border border-brown-200 rounded-lg text-sm text-brown-400 opacity-50 cursor-not-allowed">
              Próximo
              <ChevronRight size={16} />
            </span>
          )}
        </div>
      )}
    </div>
  )
}
