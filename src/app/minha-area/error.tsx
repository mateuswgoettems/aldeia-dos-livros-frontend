'use client'

export default function MyAreaError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <p className="font-serif text-xl text-brown-600">Não foi possível carregar sua área</p>
      <p className="text-sm text-brown-400 mt-2">{error.message}</p>
      <button
        onClick={reset}
        className="mt-6 px-5 py-2 bg-terracotta hover:bg-terracotta-dark text-white text-sm font-sans font-medium rounded-lg transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  )
}
