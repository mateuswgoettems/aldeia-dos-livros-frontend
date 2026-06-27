import Link from 'next/link'
import { BookOpen, Users, Star, ArrowRight, Search, Heart, Calendar } from 'lucide-react'
import { books } from '@/data/mockData'

export default function HomePage() {
  const featuredBooks = books.slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#2C1810] overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FAF7F2' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-[#C4522A] text-white text-xs font-sans font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-6">
                Biblioteca Comunitária
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FAF7F2] leading-tight mb-6">
                Bem-vindo à<br />
                <span className="text-[#D4956A] italic">Aldeia dos Livros</span>
              </h1>
              <p className="text-[#B87340] text-lg font-sans leading-relaxed mb-8 max-w-lg">
                Um espaço de cultura e acolhimento para leitores de todas as idades.
                Explore nosso acervo, faça empréstimos e descubra sua próxima história favorita.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  <BookOpen size={18} />
                  Explorar Catálogo
                </Link>
                <Link
                  href="/minha-area"
                  className="inline-flex items-center justify-center gap-2 border border-[#7A4419] text-[#D4956A] hover:border-[#D4956A] hover:text-[#FAF7F2] font-medium px-6 py-3 rounded-lg transition-colors"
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
                    { h: 'h-48', bg: '#C4522A', rotate: '-6deg' },
                    { h: 'h-56', bg: '#7A4419', rotate: '-2deg' },
                    { h: 'h-64', bg: '#9B5B2A', rotate: '0deg' },
                    { h: 'h-52', bg: '#5C3317', rotate: '3deg' },
                    { h: 'h-44', bg: '#B87340', rotate: '6deg' },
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
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-[#3D2314] rounded-sm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#F2EDE3] border-y border-[#E8C4A0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, value: '4.200+', label: 'Títulos no Acervo' },
              { icon: Users, value: '1.800+', label: 'Leitores Cadastrados' },
              { icon: Star, value: '98%', label: 'Satisfação' },
              { icon: Calendar, value: '15 anos', label: 'Servindo a Comunidade' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full mb-3" style={{ backgroundColor: 'rgba(196,82,42,0.12)' }}>
                  <stat.icon size={20} className="text-[#C4522A]" />
                </div>
                <div className="font-serif text-2xl font-bold text-[#2C1810]">{stat.value}</div>
                <div className="text-sm text-[#7A4419] font-sans mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl text-center text-[#2C1810] mb-6">Encontre seu próximo livro</h2>
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B5B2A]" />
            <input
              type="text"
              placeholder="Buscar por título, autor ou gênero..."
              className="w-full pl-12 pr-32 py-4 bg-white border border-[#E8C4A0] rounded-xl shadow-sm text-[#2C1810] placeholder-[#B87340] focus:outline-none focus:border-[#C4522A] transition-all font-sans"
            />
            <Link
              href="/catalogo"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
            >
              Buscar
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl text-[#2C1810]">Destaques do Acervo</h2>
            <p className="text-[#7A4419] font-sans mt-1">Obras imperdíveis da literatura brasileira</p>
          </div>
          <Link
            href="/catalogo"
            className="hidden sm:inline-flex items-center gap-1.5 text-[#C4522A] hover:text-[#9E3F1F] font-medium text-sm transition-colors"
          >
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredBooks.map((book) => (
            <Link
              key={book.id}
              href={`/catalogo/${book.id}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-[#F2EDE3] hover:shadow-md hover:border-[#E8C4A0] transition-all duration-300"
            >
              <div className="h-48 bg-gradient-to-br from-[#9B5B2A] to-[#2C1810] flex items-center justify-center relative overflow-hidden">
                {book.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <BookOpen size={48} className="text-[#E8C4A0] opacity-50" />
                )}
                <div className={`absolute top-3 right-3 text-xs font-sans font-semibold px-2 py-1 rounded-full ${
                  book.availableCopies > 0
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {book.availableCopies > 0 ? 'Disponível' : 'Emprestado'}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-serif text-[#2C1810] font-semibold text-base leading-tight group-hover:text-[#C4522A] transition-colors line-clamp-2 mb-1">
                  {book.title}
                </h3>
                <p className="text-sm text-[#7A4419] font-sans mb-3">{book.author}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star size={13} className="text-[#DAA520] fill-[#DAA520]" />
                    <span className="text-xs text-[#9B5B2A] font-medium">{book.rating}</span>
                  </div>
                  <span className="text-xs text-[#B87340]">{book.year}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="bg-[#2C1810] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl text-[#FAF7F2] mb-2">O que oferecemos</h2>
            <p className="text-[#B87340] font-sans">Serviços pensados para a sua experiência</p>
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
              <div key={i} className="bg-[#3D2314] rounded-2xl p-6 border border-[#5C3317]">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(196,82,42,0.2)' }}>
                  <service.icon size={20} className="text-[#E07A52]" />
                </div>
                <h3 className="font-serif text-[#FAF7F2] text-lg font-semibold mb-2">{service.title}</h3>
                <p className="text-[#9B5B2A] text-sm font-sans leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#F2EDE3] py-14">
        <div className="max-w-2xl mx-auto text-center px-4">
          <h2 className="font-serif text-3xl text-[#2C1810] mb-4">Torne-se um leitor cadastrado</h2>
          <p className="text-[#7A4419] font-sans mb-8">
            Cadastro gratuito. Acesse o acervo, faça empréstimos e participe da nossa comunidade leitora.
          </p>
          <Link
            href="/minha-area"
            className="inline-flex items-center gap-2 bg-[#C4522A] hover:bg-[#9E3F1F] text-white font-medium px-8 py-4 rounded-xl transition-colors text-base"
          >
            Cadastrar agora — é gratuito
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
