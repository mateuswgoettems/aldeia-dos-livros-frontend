'use client'

export default function CatalogError({ error }: { error: Error }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <p className="font-serif text-xl text-[#7A4419]">Erro ao carregar o catálogo</p>
      <p className="text-sm text-[#B87340] mt-2">{error.message}</p>
    </div>
  )
}
