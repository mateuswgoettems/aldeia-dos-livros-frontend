'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { BookOpen, Search, X, SlidersHorizontal } from 'lucide-react'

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

export function CatalogClient({
  publications,
  initialQuery,
}: {
  publications: Publication[]
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery ?? '')
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const allTypes = useMemo(
    () => Array.from(new Set(publications.map((p) => p.publicationType?.description ?? 'Sem categoria'))).sort(),
    [publications],
  )

  const filtered = useMemo(() => {
    return publications.filter((pub) => {
      const authorNames = pub.authors?.map((a) => a.name).join(' ') ?? ''
      const matchesQuery =
        !query ||
        pub.title.toLowerCase().includes(query.toLowerCase()) ||
        authorNames.toLowerCase().includes(query.toLowerCase())
      const matchesType =
        !selectedType ||
        (pub.publicationType?.description ?? 'Sem categoria') === selectedType
      const matchesAvailable = !availableOnly || pub.availableCopies > 0
      return matchesQuery && matchesType && matchesAvailable
    })
  }, [query, selectedType, availableOnly, publications])

  const activeFiltersCount = (selectedType ? 1 : 0) + (availableOnly ? 1 : 0)

  return (
    <div>
      {/* Search + Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B5B2A]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título ou autor..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-[#E8C4A0] rounded-xl text-[#2C1810] placeholder-[#B87340] focus:outline-none focus:border-[#C4522A] font-sans text-sm"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B5B2A] hover:text-[#2C1810]">
              <X size={16} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-sans text-sm font-medium transition-colors ${
            showFilters || activeFiltersCount > 0
              ? 'bg-[#C4522A] border-[#C4522A] text-white'
              : 'bg-white border-[#E8C4A0] text-[#7A4419] hover:border-[#C4522A] hover:text-[#C4522A]'
          }`}
        >
          <SlidersHorizontal size={16} />
          Filtros
          {activeFiltersCount > 0 && (
            <span className="bg-white text-[#C4522A] rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-white border border-[#E8C4A0] rounded-2xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1">
              <p className="text-xs font-sans font-semibold text-[#7A4419] uppercase tracking-wider mb-3">Tipo</p>
              <div className="flex flex-wrap gap-2">
                {allTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(selectedType === type ? null : type)}
                    className={`px-3 py-1.5 rounded-full text-xs font-sans font-medium transition-colors ${
                      selectedType === type
                        ? 'bg-[#C4522A] text-white'
                        : 'bg-[#F2EDE3] text-[#7A4419] hover:bg-[#E8C4A0]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:border-l sm:pl-6 border-[#E8C4A0]">
              <p className="text-xs font-sans font-semibold text-[#7A4419] uppercase tracking-wider mb-3">Disponibilidade</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#C4522A]"
                />
                <span className="text-sm text-[#2C1810] font-sans">Apenas disponíveis</span>
              </label>
            </div>
          </div>
          {activeFiltersCount > 0 && (
            <button
              onClick={() => { setSelectedType(null); setAvailableOnly(false) }}
              className="mt-4 text-xs text-[#C4522A] hover:text-[#9E3F1F] font-medium"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Results count */}
      <p className="text-sm text-[#9B5B2A] font-sans mb-5">
        {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'} encontrados
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen size={48} className="text-[#D4956A] mx-auto mb-4 opacity-50" />
          <p className="font-serif text-xl text-[#7A4419]">Nenhuma publicação encontrada</p>
          <p className="text-[#B87340] font-sans mt-2 text-sm">Tente outros termos ou remova os filtros</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((pub) => {
            const authorName = pub.authors?.[0]?.name ?? 'Autor desconhecido'
            const typeLabel = pub.publicationType?.description ?? 'Sem categoria'
            return (
              <Link
                key={pub.id}
                href={`/catalogo/${pub.id}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-[#F2EDE3] hover:shadow-md hover:border-[#D4956A] transition-all duration-300"
              >
                <div className="h-52 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] flex items-center justify-center relative overflow-hidden">
                  {pub.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pub.coverUrl}
                      alt={pub.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <BookOpen size={48} className="text-[#E8C4A0] opacity-50" />
                  )}
                  <div className={`absolute top-3 right-3 text-xs font-sans font-semibold px-2 py-1 rounded-full ${
                    pub.availableCopies > 0
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {pub.availableCopies > 0 ? `${pub.availableCopies} disp.` : 'Emprestado'}
                  </div>
                </div>
                <div className="p-4">
                  <span className="text-[10px] bg-[#F2EDE3] text-[#7A4419] px-2 py-0.5 rounded-full font-sans inline-block mb-2">
                    {typeLabel}
                  </span>
                  <h3 className="font-serif text-[#2C1810] font-semibold text-base leading-tight group-hover:text-[#C4522A] transition-colors line-clamp-2 mb-1">
                    {pub.title}
                  </h3>
                  <p className="text-sm text-[#7A4419] font-sans mb-3">{authorName}</p>
                  <p className="text-xs text-[#B87340]">{pub.publicationYear}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
