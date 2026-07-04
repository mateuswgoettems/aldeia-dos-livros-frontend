'use client'

export default function MyAreaError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <p className="font-serif text-xl text-[#7A4419]">Não foi possível carregar sua área</p>
      <p className="text-sm text-[#B87340] mt-2">{error.message}</p>
      <button
        onClick={reset}
        className="mt-6 px-5 py-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white text-sm font-sans font-medium rounded-lg transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  )
}
