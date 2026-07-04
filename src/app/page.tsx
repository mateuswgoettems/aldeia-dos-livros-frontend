import Link from 'next/link'
import { BookOpen, ArrowRight, Search, Heart, Calendar } from 'lucide-react'
import { getApolloClient } from '@/lib/apollo/client'
import {
  PublicationsDocument,
  CopiesDocument,
  LibraryStatsDocument,
} from '@/gql/__generated__/graphql'
import { FeaturedBooks, type FeaturedBook } from '@/components/home/FeaturedBooks'
import { StatsStrip, type LibraryStats } from '@/components/home/StatsStrip'

async function fetchHomeData(): Promise<{
  featuredBooks: FeaturedBook[]
  stats: LibraryStats | null
}> {
  const client = await getApolloClient()
  const [publicationsRes, copiesRes, statsRes] = await Promise.allSettled([
    client.query({
      query: PublicationsDocument,
      variables: { pagination: { page: 1, limit: 4 } },
    }),
    client.query({ query: CopiesDocument }),
    client.query({ query: LibraryStatsDocument }),
  ])

  const stats =
    statsRes.status === 'fulfilled'
      ? (statsRes.value.data?.libraryStats ?? null)
      : null
  if (statsRes.status === 'rejected') {
    console.error('[HomePage] libraryStats query failed:', statsRes.reason)
  }

  // The home must render even when the API is unreachable — the featured
  // section simply disappears.
  if (publicationsRes.status === 'rejected') {
    console.error('[HomePage] publications query failed:', publicationsRes.reason)
    return { featuredBooks: [], stats }
  }

  const copies =
    copiesRes.status === 'fulfilled' ? (copiesRes.value.data?.copies ?? []) : []
  const availableByPublication = new Set(
    copies.filter((c) => c.status === 'AVAILABLE').map((c) => c.publicationId),
  )

  const featuredBooks = (publicationsRes.value.data?.publications?.items ?? []).map(
    (pub) => ({
      id: pub.id,
      title: pub.title,
      author: pub.authors?.[0]?.name ?? null,
      year: pub.publicationYear,
      coverUrl: pub.coverUrl ?? null,
      available: availableByPublication.has(pub.id),
    }),
  )

  return { featuredBooks, stats }
}

export default async function HomePage() {
  const { featuredBooks, stats } = await fetchHomeData()

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-brown-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FAF7F2' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-terracotta text-white text-xs font-sans font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-6">
                Biblioteca Comunitária
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-cream leading-tight mb-6">
                Bem-vindo à<br />
                <span className="text-brown-300 italic">Aldeia dos Livros</span>
              </h1>
              <p className="text-brown-400 text-lg font-sans leading-relaxed mb-8 max-w-lg">
                Um espaço de cultura e acolhimento para leitores de todas as idades.
                Explore nosso acervo, faça empréstimos e descubra sua próxima história favorita.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  <BookOpen size={18} />
                  Explorar Catálogo
                </Link>
                <Link
                  href="/minha-area"
                  className="inline-flex items-center justify-center gap-2 border border-brown-600 text-brown-300 hover:border-brown-300 hover:text-cream font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  Minha Área
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            {/* Decorative books */}
            <div className="hidden lg:flex justify-center items-center">
              <div className="relative w-72 h-72">
                <div className="absolute inset-0 flex items-end justify-center gap-3">
                  {[
                    { h: 'h-48', bg: 'var(--terracotta)', rotate: '-6deg' },
                    { h: 'h-56', bg: 'var(--brown-600)', rotate: '-2deg' },
                    { h: 'h-64', bg: 'var(--brown-500)', rotate: '0deg' },
                    { h: 'h-52', bg: 'var(--brown-700)', rotate: '3deg' },
                    { h: 'h-44', bg: 'var(--brown-400)', rotate: '6deg' },
                  ].map((book, i) => (
                    <div
                      key={i}
                      className="w-10 rounded-t-sm shadow-xl"
                      style={{
                        height: book.h,
                        backgroundColor: book.bg,
                        transform: `rotate(${book.rotate})`,
                      }}
                    >
                      <div className="w-full h-full rounded-t-sm opacity-20 bg-gradient-to-b from-white to-transparent" />
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-brown-800 rounded-sm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <StatsStrip stats={stats} />

      {/* Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl text-center text-brown-900 mb-6">Encontre seu próximo livro</h2>
          <form action="/catalogo" method="get" className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-brown-500" />
            <input
              type="text"
              name="q"
              placeholder="Buscar por título ou autor..."
              className="w-full pl-12 pr-32 py-4 bg-white border border-brown-200 rounded-xl shadow-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:border-terracotta transition-all font-sans"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-terracotta text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-terracotta-dark transition-colors"
            >
              Buscar
            </button>
          </form>
        </div>
      </section>

      {/* Featured Books */}
      <FeaturedBooks books={featuredBooks} />

      {/* Services */}
      <section className="bg-brown-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl text-cream mb-2">O que oferecemos</h2>
            <p className="text-brown-400 font-sans">Serviços pensados para a sua experiência</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Empréstimo de Livros',
                desc: 'Retire até 3 livros por vez com prazo de 14 dias, com possibilidade de renovação online.',
              },
              {
                icon: Heart,
                title: 'Clube de Leitura',
                desc: 'Participe dos nossos grupos de leitura mensais e compartilhe reflexões com outros leitores.',
              },
              {
                icon: Calendar,
                title: 'Eventos Culturais',
                desc: 'Bate-papos com autores, contação de histórias e oficinas literárias ao longo do ano.',
              },
            ].map((service, i) => (
              <div key={i} className="bg-brown-800 rounded-2xl p-6 border border-brown-700">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 bg-terracotta/20">
                  <service.icon size={20} className="text-terracotta-light" />
                </div>
                <h3 className="font-serif text-cream text-lg font-semibold mb-2">{service.title}</h3>
                <p className="text-brown-500 text-sm font-sans leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-cream-dark py-14">
        <div className="max-w-2xl mx-auto text-center px-4">
          <h2 className="font-serif text-3xl text-brown-900 mb-4">Torne-se um leitor cadastrado</h2>
          <p className="text-brown-600 font-sans mb-8">
            Cadastro gratuito. Acesse o acervo, faça empréstimos e participe da nossa comunidade leitora.
          </p>
          <Link
            href="/cadastro"
            className="inline-flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white font-medium px-8 py-4 rounded-xl transition-colors text-base"
          >
            Cadastrar agora — é gratuito
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
